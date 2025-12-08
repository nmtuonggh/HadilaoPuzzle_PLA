import { _decorator, Component, EventTouch, Input, input, Label, Node } from 'cc';
import { EventListener } from './EventListener';
import { GameEvent } from './GameEvent';
const { ccclass, property } = _decorator;

@ccclass( 'TimeConcept' )
export class TimeConcept extends Component
{
    //#region Properties
    @property( { type: Label, tooltip: 'Label hiển thị thời gian' } )
    timeLabel: Label = null;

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
        this.updateLabel();
    }

    update ( deltaTime: number )
    {
        if ( !this._isRunning || this._isPaused ) return;

        this._currentTime -= deltaTime;

        if ( this._currentTime <= 0 )
        {
            this._currentTime = 0;
            this._isRunning = false;
            this.updateLabel();
            this.onLose();
            return;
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
    //#endregion
}


