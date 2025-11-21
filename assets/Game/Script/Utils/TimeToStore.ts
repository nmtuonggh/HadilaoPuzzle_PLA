import { _decorator, Component, Node, input, Input, EventTouch } from 'cc';
import { PLAConfig } from '../Core/PLAConfig';
import { PlayableAdsManager } from '../../../IkamePLA/PAIkame/base-script/PlayableAds/PlayableAdsManager';
const { ccclass, property } = _decorator;

@ccclass( 'TimeToStore' )
export class TimeToStore extends Component
{
    @property( PLAConfig )
    config: PLAConfig;

    private _hasStarted: boolean = false;
    private _timeUp: boolean = false;

    start ()
    {
        input.on( Input.EventType.TOUCH_START, this.onTouchStart, this );
    }

    onDestroy ()
    {
        input.off( Input.EventType.TOUCH_START, this.onTouchStart, this );
    }

    onTouchStart ()
    {
        if ( !this.config )
        {
            if ( PLAConfig.Instance )
            {
                this.config = PLAConfig.Instance;
            } else
            {
                return;
            }
        }

        if ( !this._hasStarted )
        {
            this._hasStarted = true;
            if ( this.config.timeToStore )
            {
                this.scheduleOnce( () =>
                {
                    this._timeUp = true;
                    PlayableAdsManager.Instance().ForceOpenStore();
                }, this.config.timeToStoreDuration );
            }
        }

        if ( this._timeUp )
        {
            PlayableAdsManager.Instance().ForceOpenStore();
        }
    }


}


