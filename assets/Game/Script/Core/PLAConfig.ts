import { _decorator, Component, Node } from 'cc';
import { GameManager } from './GameManager';
const { ccclass, property } = _decorator;

@ccclass( 'PLAConfig' )
export class PLAConfig extends Component
{
    public static Instance: PLAConfig = null!;
    @property()
    lastItemToStore: boolean = false;
    @property( Node )
    forceStoreNode: Node = null!;

    protected onLoad (): void
    {
        PLAConfig.Instance = this;
    }

    public ActiveForceStoreNode (): void
    {
        this.forceStoreNode.active = true;
    }

    
}


