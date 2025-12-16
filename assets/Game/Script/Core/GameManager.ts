import { _decorator, Component, Node } from 'cc';
import { Item } from '../Component/Item';
import { UIManager } from './UIManager';
import { LevelController } from './LevelController';
import { PLAConfig } from './PLAConfig';
const { ccclass, property } = _decorator;

@ccclass( 'GameManager' )
export class GameManager extends Component
{
    public static Instance: GameManager = null!;

    @property( Node )
    ItemHolderNode: Node = null!;
    @property( UIManager )
    uiManager: UIManager = null!;
    @property( LevelController )
    levelController: LevelController = null!;
    @property(Node)
    forceStoreNode: Node = null!;


    totalItem: number = 0;
    pickedItem: number = 0;

    isLevelComplete: boolean = false;
    isLose: boolean = false;

    onLoad (): void
    {
        GameManager.Instance = this;
    }

    protected start (): void
    {
        this.levelController.initLevel();
        this.totalItem = this.levelController.itemFactory.SpawnOrder.length;
    }

    protected update ( dt: number ): void
    {
        //checkWin
        if ( this.ItemHolderNode.getComponentsInChildren( Item ).length === 0 && !this.isLevelComplete )
        {
            this.isLevelComplete = true;
            this.uiManager.showWinUI();
        }
        //checkLose
    }

    checkLastItemToStore (): boolean
    {
        if ( this.totalItem - this.pickedItem <= 2 )
        {
            this.forceStoreNode.active = true;
            return true;
        }
        return false;
    }
}


