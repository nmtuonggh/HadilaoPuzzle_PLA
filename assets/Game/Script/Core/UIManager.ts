import { _decorator, Component, Node } from 'cc';
import { AudioManager } from '../Audio/AudioManager';
import { TrackingManager } from 'db://assets/IkamePLA/PAIkame/base-script/PlayableAds/Tracking/TrackingManager';
import { PlayableAdsManager } from 'db://assets/IkamePLA/PAIkame/base-script/PlayableAds/PlayableAdsManager';
import { GameEvent } from '../Utils/GameEvent';
import { EventListener } from '../Utils/EventListener';
const { ccclass, property } = _decorator;

@ccclass( 'UIManager' )
export class UIManager extends Component
{
    //#region Singleton
    public static instance: UIManager | null = null;


    //#endregion
    @property( Node )
    loseUI: Node = null!;
    @property( Node )
    winUI: Node = null!;
    @property( Node )
    forceStoreNode: Node = null!;

    onLoad (): void
    {
        UIManager.instance = this;
    }

    @property( { type: Node, tooltip: 'Popup thua' } )
    loseNode: Node = null;

    //đăng ký event
    start ()
    {
        EventListener.on( GameEvent.ON_GAME_LOSE, this.showLoseUI, this );
    }

    //hủy đăng ký event
    onDestroy ()
    {
        EventListener.off( GameEvent.ON_GAME_LOSE, this.showLoseUI, this );
    }


    public showLoseUI (): void
    {
        this.loseUI.active = true;
        AudioManager.instance.playFail();
        AudioManager.instance.stopSound();
        this.forceStoreNode.active = true;
        this.scheduleOnce( () =>
        {
            PlayableAdsManager.Instance().ForceOpenStore();
        }, 3 );
    }

    public showWinUI (): void
    {

        this.winUI.active = true;


    }
}


