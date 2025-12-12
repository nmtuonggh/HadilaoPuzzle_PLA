import { _decorator, AudioClip, AudioSource, Color, Component, EventTouch, Input, input, Label, Node, Tween, Vec3, tween } from 'cc';
import { EventListener } from './EventListener';
import { GameEvent } from './GameEvent';
const { ccclass, property } = _decorator;

@ccclass( 'TimeConcept' )
export class TimeConcept extends Component
{
    //#region Properties
    @property( { type: Label, tooltip: 'Label hiển thị thời gian' } )
    timeLabel: Label = null;

    @property( { type: Node, tooltip: 'Icon đếm thời gian' } )
    icon: Node = null;

    @property( { type: AudioSource, tooltip: 'AudioSource phát tick' } )
    audioSource: AudioSource = null;

    @property( { type: AudioClip, tooltip: 'Âm tick mỗi nhịp' } )
    tickClip: AudioClip = null;

    @property( { tooltip: 'Tổng thời gian (giây)' } )
    totalTime: number = 60;

    @property( { tooltip: 'Tự động bắt đầu khi start' } )
    autoStart: boolean = false;
    //#endregion

    //#region Variables
    /** Thời gian còn lại */
    private _currentTime: number = 0;

    /** Đang chạy hay không */
    private _isRunning: boolean = false;

    /** Đang tạm dừng hay không */
    private _isPaused: boolean = false;

    /** Đã bắt đầu lần đầu chưa */
    private _isStarted: boolean = false;

    /** Ngưỡng kích hoạt hiệu ứng căng thẳng */
    private _lowTimeThreshold: number = 30;

    /** Đã kích hoạt hiệu ứng căng thẳng chưa */
    private _lowTimeTriggered: boolean = false;

    /** Giây nguyên gần nhất để biết khi nào nhịp đếm thay đổi */
    private _lastSecond: number = 0;

    /** Màu gốc của label thời gian */
    private _initialLabelColor: Color = Color.WHITE.clone();

    /** Góc quay gốc của icon */
    private _iconBaseEuler: Vec3 = new Vec3( 0, 0, 0 );

    /** Tween lắc icon */
    private _iconShakeTween: Tween<{ z: number }> = null;

    /** Tween nhịp đập label */
    private _pulseTween: Tween<Node> = null;
    //#endregion

    //#region Getters
    public get currentTime (): number { return this._currentTime; }
    public get isRunning (): boolean { return this._isRunning; }
    public get isPaused (): boolean { return this._isPaused; }
    public get isStarted (): boolean { return this._isStarted; }
    public get timeProgress (): number { return this._currentTime / this.totalTime; }
    //#endregion

    onLoad ()
    {
        if ( this.timeLabel )
        {
            this._initialLabelColor = this.timeLabel.color.clone();
        }

        if ( this.icon )
        {
            this._iconBaseEuler = this.icon.eulerAngles.clone();
        }

        // Đăng ký sự kiện touch toàn màn hình
        input.on( Input.EventType.TOUCH_START, this.onTouchStart, this );
    }

    onDestroy ()
    {
        // Hủy đăng ký sự kiện khi component bị destroy
        input.off( Input.EventType.TOUCH_START, this.onTouchStart, this );
    }

    start ()
    {
        this._currentTime = this.totalTime;
        this._lastSecond = Math.ceil( this._currentTime );
        this.updateLabel();
    }

    update ( deltaTime: number )
    {
        if ( !this._isRunning || this._isPaused ) return;

        this._currentTime -= deltaTime;

        if ( !this._lowTimeTriggered && this._currentTime <= this._lowTimeThreshold )
        {
            this.startLowTimeEffects();
        }

        if ( this._currentTime <= 0 )
        {
            this._currentTime = 0;
            this._isRunning = false;
            this.updateLabel();
            this.onLose();
            return;
        }

        const currentSecond = Math.ceil( this._currentTime );
        if ( currentSecond !== this._lastSecond )
        {
            this._lastSecond = currentSecond;
            this.playPulse();
        }

        this.updateLabel();
    }

    //#region Public Methods
    /**
     * Gọi khi touch start - bắt đầu đếm thời gian
     */
    public onTouchStart ()
    {
        if ( !this._isStarted )
        {
            this.startTimer();
        }
    }

    /**
     * Bắt đầu đếm thời gian
     */
    public startTimer ()
    {
        this._currentTime = this.totalTime;
        this._isRunning = true;
        this._isPaused = false;
        this._isStarted = true;
        this._lowTimeTriggered = false;
        this._lastSecond = Math.ceil( this._currentTime );
        this.resetVisuals();
        this.updateLabel();
    }

    /**
     * Tạm dừng
     */
    public pause ()
    {
        this._isPaused = true;
    }

    /**
     * Tiếp tục sau khi pause
     */
    public resume ()
    {
        this._isPaused = false;
    }

    /**
     * Dừng hoàn toàn
     */
    public stop ()
    {
        this._isRunning = false;
        this._isPaused = false;
    }

    /**
     * Reset về trạng thái ban đầu
     */
    public reset ()
    {
        this._currentTime = this.totalTime;
        this._isRunning = false;
        this._isPaused = false;
        this._isStarted = false;
        this._lowTimeTriggered = false;
        this._lastSecond = Math.ceil( this._currentTime );
        this.resetVisuals();
        this.updateLabel();
    }

    /**
     * Thêm thời gian bonus
     */
    public addTime ( seconds: number )
    {
        this._currentTime += seconds;
        if ( this._currentTime > this.totalTime )
        {
            this._currentTime = this.totalTime;
        }
        this.updateLabel();
    }

    /**
     * Set lại total time mới
     */
    public setTotalTime ( seconds: number )
    {
        this.totalTime = seconds;
        this._currentTime = seconds;
        this.updateLabel();
    }
    //#endregion

    //#region Private Methods
    /**
     * Update label hiển thị
     */
    private updateLabel ()
    {
        if ( !this.timeLabel ) return;

        const minutes = Math.floor( this._currentTime / 60 );
        const seconds = Math.floor( this._currentTime % 60 );

        // Format: MM:SS
        const mm = minutes < 10 ? '0' + minutes : minutes.toString();
        const ss = seconds < 10 ? '0' + seconds : seconds.toString();
        this.timeLabel.string = `${ mm }:${ ss }`;
    }

    /**
     * Gọi khi hết thời gian - Tự implement logic trong đây
     */
    private onLose ()
    {
        console.log( '[TimeConcept] Time is up! - onLose called' );

        // TODO: Implement your lose logic here
        // Ví dụ:
        // - Hiện popup thua
        // - Gọi event
        // - Chuyển scene
        EventListener.emit( GameEvent.ON_GAME_LOSE );
    }

    /**
     * Bắt đầu hiệu ứng khi gần hết thời gian
     */
    private startLowTimeEffects ()
    {
        this._lowTimeTriggered = true;

        if ( this.timeLabel )
        {
            this.timeLabel.color = Color.RED;
        }

        this.startIconShake();
    }

    /**
     * Lắc icon trên trục Z
     */
    private startIconShake ()
    {
        if ( !this.icon ) return;

        this.stopIconShake();

        const centerZ = this._iconBaseEuler.z;
        const leftZ = centerZ - 10;
        const rightZ = centerZ + 10;
        const base = this._iconBaseEuler.clone();

        // Tween trên giá trị z và áp vào icon, tránh lỗi không tween được eulerAngles trực tiếp
        const zHolder = { z: centerZ };
        this._iconShakeTween = tween( zHolder )
            .to( 0.08, { z: rightZ }, {
                onUpdate: () => this.icon.setRotationFromEuler( base.x, base.y, zHolder.z ),
            } )
            .to( 0.08, { z: leftZ }, {
                onUpdate: () => this.icon.setRotationFromEuler( base.x, base.y, zHolder.z ),
            } )
            .to( 0.08, { z: centerZ }, {
                onUpdate: () => this.icon.setRotationFromEuler( base.x, base.y, zHolder.z ),
            } )
            .repeatForever()
            .start();
    }

    /**
     * Dừng lắc và trả icon về trạng thái ban đầu
     */
    private stopIconShake ()
    {
        if ( this._iconShakeTween )
        {
            this._iconShakeTween.stop();
            this._iconShakeTween = null;
        }

        if ( this.icon )
        {
            this.icon.eulerAngles = this._iconBaseEuler.clone();
        }
    }

    /**
     * Nhịp đập label mỗi giây
     */
    private playPulse ()
    {
        if ( !this.timeLabel ) return;

        if ( this._pulseTween )
        {
            this._pulseTween.stop();
        }

        const target = this.timeLabel.node;
        target.setScale( Vec3.ONE );

        this._pulseTween = tween( target )
            .to( 0.08, { scale: new Vec3( 1.12, 1.12, 1 ) } )
            .to( 0.08, { scale: Vec3.ONE } )
            .start();

        this.playTickSound();
    }

    /**
     * Phát âm tick nếu đủ điều kiện
     */
    private playTickSound ()
    {
        // Chỉ kêu trong 30s cuối và khi đang chạy
        if ( !this._lowTimeTriggered || !this._isRunning || this._isPaused ) return;
        if ( !this.audioSource || !this.tickClip ) return;

        this.audioSource.playOneShot( this.tickClip );
    }

    /**
     * Trả về trạng thái hiển thị an toàn
     */
    private resetVisuals ()
    {
        if ( this.timeLabel )
        {
            this.timeLabel.color = this._initialLabelColor.clone();
            this.timeLabel.node.setScale( Vec3.ONE );
        }

        this.stopIconShake();
    }
    //#endregion
}


