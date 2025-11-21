import { _decorator, Component, Node, input, Input } from 'cc';
import { PLAConfig } from '../Core/PLAConfig';
import { PlayableAdsManager } from '../../../IkamePLA/PAIkame/base-script/PlayableAds/PlayableAdsManager';
const { ccclass, property } = _decorator;

@ccclass( 'TouchToStore' )
export class TouchToStore extends Component
{
    @property( PLAConfig )
    config: PLAConfig;

    private _currentTouchCount: number = 0;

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

        if ( this.config.touchToStore )
        {
            this._currentTouchCount++;
            if ( this._currentTouchCount >= this.config.touchToStoreDuration )
            {
                PlayableAdsManager.Instance().ForceOpenStore();
            }
        }
    }
}


