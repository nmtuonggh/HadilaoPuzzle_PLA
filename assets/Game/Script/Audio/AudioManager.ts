import { _decorator, Component, Node, AudioSource, AudioClip } from 'cc';
import { EventDispatcher } from 'db://assets/_iKame/scripts/designPatterns/observer/EventDispatcher';
import { EventName } from 'db://assets/_iKame/scripts/designPatterns/observer/EventName';
const { ccclass, property } = _decorator;

@ccclass( 'AudioManager' )
export class AudioManager extends Component
{
    static instance: AudioManager = null;

    //#region AUDIO SOURCES
    @property( AudioSource )
    public audioSource: AudioSource = null;
    @property( Node )
    backgroundMusic: Node = null;
    @property( Node )
    potBoiling: Node = null;
    //#endregion

    //#region AUDIO CLIPS
    @property( { type: [ AudioClip ] } )
    private pickItem: AudioClip = null;
    @property( AudioClip )
    private oderComplete: AudioClip = null;
    @property( AudioClip )
    private fail: AudioClip = null;
    //#endregion

    protected onLoad (): void
    {
        AudioManager.instance = this;
    }

    onEnable (): void
    {
        EventDispatcher.addListener( EventName.PlaySFX, this.playSFX, this );
    }
    onDisable (): void
    {
        EventDispatcher.removeListener( EventName.PlaySFX, this.playSFX, this );
    }
    //#region PUBLIC METHODS
    public playBGMusic ()
    {
        if ( this.backgroundMusic.active )
        {
            //this.backgroundMusic.getComponent( AudioSource ).play();
        }
    }
    public playPotBoiling (): void
    {
        if ( this.potBoiling.active )
        {
            this.potBoiling.getComponent( AudioSource ).play();
        }
    }

    stopSound (): void
    {
        this.backgroundMusic.getComponent( AudioSource ).stop();
        this.potBoiling.getComponent( AudioSource ).stop();
    }

    public changeVolume ( volume: number )
    {
        this.audioSource.volume = volume;
    }
    public playPickItem (): void
    {
        this.audioSource.playOneShot( this.pickItem );
    }
    public playOderComplete (): void
    {
        this.audioSource.playOneShot( this.oderComplete );
    }
    public playFail (): void
    {
        this.audioSource.playOneShot( this.fail );
    }
    public playSFX ( audioClip: AudioClip ): void
    {
        this.audioSource.playOneShot( audioClip );
    }

}


