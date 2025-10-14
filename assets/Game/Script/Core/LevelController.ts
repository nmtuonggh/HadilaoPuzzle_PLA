import { _decorator, Component, Node } from 'cc';
import { Pot } from '../Component/Pot/Pot';
import { ItemFactory } from './ItemFactory';
import { LevelData } from '../Data/LevelData';
import { Item } from '../Component/Item';
const { ccclass, property } = _decorator;

@ccclass( 'LevelController' )
export class LevelController extends Component
{
    //#region Fields
    @property( LevelData )
    levelData: LevelData = null;
    @property( ItemFactory )
    itemFactory: ItemFactory = null;
    @property( Pot )
    pot: Pot = null;

    //#endregion

    //#region Methods

    protected start (): void
    {
        this.initLevel();
    }

    initLevel (): void
    {
        this.itemFactory.initializePool();
        this.spawnItem();
    }

    spawnItem (): void
    {
        for ( let i = 0; i < this.pot.LinePoints.length; i++ )
        {
            const linePoint = this.pot.LinePoints[ i ];
            const floatingNode = linePoint.floating;
            const belowNode = linePoint.below;
            const itemTop = this.itemFactory.spawnNextItem( floatingNode.getWorldPosition() );
            const itemBottom = this.itemFactory.spawnNextItem( belowNode.getWorldPosition() );

            itemTop.getComponent( Item ).switchState( 5 );
            itemBottom.getComponent( Item ).switchState( 5 );
            itemTop.setParent( floatingNode );
            itemBottom.setParent( belowNode );
            itemTop.setPosition( 0, 0, 0 );
            itemBottom.setPosition( 0, 0, 0 );


            itemTop.getComponent( Item ).switchState( 2 ); //1 là chìm
            itemBottom.getComponent( Item ).switchState( 1 ); //2 là trên mặt nước
        }
    }
    //#endregion
}


