import { _decorator, Component, Node } from 'cc';
import { Pot } from '../Component/Pot/Pot';
import { ItemFactory } from './ItemFactory';
import { LevelData } from '../Data/LevelData';
import { Item, ItemState } from '../Component/Item';
import { BoxContainer } from '../Component/Container/BoxContainer';
import { BoxSpawnManager } from '../Component/Container/BoxSpawnManager';
import { Object3D } from '../CollisionSystem/Object3D';
import { ItemCollisionManager } from '../CollisionSystem/ItemCollisionManager';
const { ccclass, property } = _decorator;

@ccclass( 'LevelController' )
export class LevelController extends Component
{

    //instance
    static Instance: LevelController = null;
    //#region Fields
    @property( { type: LevelData, group: { name: 'Reference', id: '1' } } )
    levelData: LevelData = null;
    @property( { type: ItemFactory, group: { name: 'Reference', id: '1' } } )
    itemFactory: ItemFactory = null;
    @property( { type: Pot, group: { name: 'Reference', id: '1' } } )
    pot: Pot = null;
    @property( { type: BoxContainer, group: { name: 'Reference', id: '1' } } )
    boxContainer: BoxContainer = null;
    @property( { type: BoxSpawnManager, group: { name: 'Reference', id: '1' } } )
    boxSpawnManager: BoxSpawnManager = null;
    @property(ItemCollisionManager)
    itemCollisionManager: ItemCollisionManager = null;
    //#endregion

    //#region Methods

    protected onLoad (): void
    {
        LevelController.Instance = this;
    }

    protected start (): void
    {
        this.initLevel();
    }

    initLevel (): void
    {
        //init
        this.itemFactory.initializePool(); //init item pool
        this.spawnItem();
        this.boxSpawnManager.initializeBoxData(); //init spawn box data


        this.boxContainer.initBox(); //init box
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

            linePoint.linkItemTop = itemTop;
            linePoint.linkItemBottom = itemBottom;

            itemTop.getComponent( Item ).linePost = linePoint;
            itemBottom.getComponent( Item ).linePost = linePoint;

            itemTop.getComponent( Item ).switchState( 5 );
            itemBottom.getComponent( Item ).switchState( 5 );

            itemTop.setParent( floatingNode );
            itemBottom.setParent( belowNode );

            itemTop.setPosition( 0, 0, 0 );
            itemBottom.setPosition( 0, 0, 0 );

            itemTop.getComponent( Item ).switchState( ItemState.Floating );
            itemBottom.getComponent( Item ).switchState( ItemState.Sinking );

            this.addItemToItemCollisionManager(itemTop);
            this.addItemToItemCollisionManager(itemBottom);
        }
    }

    spawnNewItem (): void
    {
        for ( let i = 0; i < this.pot.LinePoints.length; i++ )
        {
            if ( !this.pot.LinePoints[ i ].linkItemBottom )
            {
                const linePoint = this.pot.LinePoints[ i ];
                const belowNode = linePoint.below;
                const itemBottom = this.itemFactory.spawnNextItem( belowNode.getWorldPosition() );

                if ( itemBottom )
                {
                    linePoint.linkItemBottom = itemBottom;

                    itemBottom.getComponent( Item ).linePost = linePoint;
                    itemBottom.setParent( belowNode );
                    itemBottom.setPosition( 0, 0, 0 );

                    itemBottom.getComponent( Item ).switchState( ItemState.Sinking );
                    this.addItemToItemCollisionManager(itemBottom);
                }
                else
                {

                }
            }
        }
    }
    //#endregion

    addItemToItemCollisionManager (node: Node): void
    {
        let obj3D = node.getComponent(Object3D);
        this.itemCollisionManager.addItem(obj3D);
    }
}


