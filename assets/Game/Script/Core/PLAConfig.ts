import { _decorator, Component, Node } from 'cc';
import { GameManager } from './GameManager';
const { ccclass, property } = _decorator;

@ccclass( 'PLAConfig' )
export class PLAConfig extends Component
{
    public static Instance: PLAConfig = null!;

    onLoad ()
    {
        PLAConfig.Instance = this;
    }

    @property()
    timeToStore: boolean = false;
    @property( { visible: function () { return this.timeToStore } } )
    timeToStoreDuration: number = 0;

    @property()
    touchToStore: boolean = false;
    @property( { visible: function () { return this.touchToStore } } )
    touchToStoreDuration: number = 0;
}


