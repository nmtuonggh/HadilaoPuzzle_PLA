import { _decorator, Component, instantiate, Node, Prefab, SpriteFrame, Vec3 } from 'cc';
import { ContainSlot } from './ContainSlot';
import { BoxSlot } from './BoxSlot';
import { ShelfContainer } from './ShelfContainer';
import { Box } from '../Box';
import { tweenUtils } from '../../Utils/TweenUtils';
import { GameConfig } from '../../Core/GameConfig';
import { BoxSpawnManager } from './BoxSpawnManager';
import { LevelData } from '../../Data/LevelData';
import { Item } from '../Item';
const { ccclass, property } = _decorator;

@ccclass( 'BoxContainer' )
export class BoxContainer extends Component
{
    //#region Singleton
    private static _instance: BoxContainer | null = null;

    public static get Instance (): BoxContainer | null
    {
        return BoxContainer._instance;
    }
    //#endregion

    //#region Field
    @property( [ ContainSlot ] )
    private containSlots: ContainSlot[] = [];
    @property( BoxSpawnManager )
    private boxSpawnManager: BoxSpawnManager = null!;
    @property( Prefab )
    private boxPrefab: Prefab | null = null;
    @property( Node )
    private spawnPosition: Node | null = null;

    @property( LevelData )
    private levelData: LevelData = null!;
    //#endregion

    //#region Property
    public get ContainSlots (): ContainSlot[]
    {
        return this.containSlots;
    }
    //#endregion

    //#region Lifecycle
    protected onLoad (): void
    {
        if ( BoxContainer._instance === null )
        {
            BoxContainer._instance = this;
        }
    }

    protected onDestroy (): void
    {

        if ( BoxContainer._instance === this )
        {
            BoxContainer._instance = null;
        }
    }

    protected start (): void
    {
    }
    //#endregion

    //#region Method
    //#region Public Method

    //#region FindSlotForItem
    /**
     * Tìm BoxSlot trống đầu tiên trong Box có ID trùng với itemId
     * @param itemId ID của item cần tìm slot
     * @returns BoxSlot trống nếu tìm thấy, null nếu không tìm thấy
     */
    public findSlotForItem ( itemId: number ): BoxSlot | null
    {
        // Duyệt tuwf dau den cuoi
        for ( const containSlot of this.containSlots )
        {
            const box = containSlot.Box;
            // Kiểm tra nếu box tồn tại và có id trùng với itemId
            if ( box && box.Id === itemId )
            {
                // Duyệt qua tất cả các BoxSlot trong box này
                for ( const boxSlot of box.Slots )
                {
                    // Kiểm tra nếu boxSlot chưa có linkItem
                    if ( !boxSlot.linkItem )
                    {
                        return boxSlot;
                    }
                }
            }
        }
        return null;
    }

    public findContainSlotForBox (): ContainSlot | null
    {
        for ( const containSlot of this.containSlots )
        {
            if ( containSlot.Box === null )
            {
                return containSlot;
            }
        }
        return null;
    }
    //#endregion

    //#region Private Method

    public onBoxCompleted ( containSlot: ContainSlot ): void
    {
        containSlot.Box = null;
        let id = this.boxSpawnManager.randomBox();
        if ( id === -10 )
        {
            console.error( 'BoxContainer.onBoxComplete: Không có box để tạo' );
            return;
        }
        this.createBox( id );
    }

    //#region Create Box
    createBox ( id: number ): void
    {
        const boxNode = instantiate( this.boxPrefab );
        const box = boxNode.getComponent( Box );

        box.Id = id;

        let icon = this.findSpriteFrame( id );
        box.spriteFrame.spriteFrame = icon;

        boxNode.setParent( this.spawnPosition );
        boxNode.setPosition( 0, 0, 0 );

        this.boxSpawnManager.removeFirstBoxData( box.Id );
        let containSlot = this.findContainSlotForBox();
        this.updateQueueContainSlot( containSlot );
        box.ContainSlot = containSlot;

        let tween = tweenUtils( boxNode )
            .to
            ( GameConfig.NEW_BOX_ANIM_IN_DURATION,
                { worldPosition: containSlot.node.getWorldPosition(), height: GameConfig.NEW_BOX_ANIM_IN_HEIGHT } )
            .start();

        tween.call( () =>
        {
            boxNode.setParent( containSlot.node, true );
            containSlot.Box = box;
            ShelfContainer.Instance.onNewBoxArrive( box );
        } )
    }

    findSpriteFrame ( itemId: number ): SpriteFrame
    {
        let itemData = this.levelData.itemDataList.find( ( item ) => item.id === itemId );
        if ( itemData )
        {
            return itemData.icon;
        }
        return null;
    }

    //#region InitContainSlot
    initContainSlot (): void
    {
        this.containSlots = [];
        this.node.getComponentsInChildren( ContainSlot ).forEach( ( containSlot ) =>
        {
            if ( containSlot.node.active )
            {
                this.containSlots.push( containSlot );
            }
        } );
    }

    //#endregion

    //#region SetLayOutContainSlot
    setLayOutContainSlot (): void
    {
        let activeContainSlots: ContainSlot[] = [];
        const containSlots = this.node.getComponentsInChildren( ContainSlot );
        containSlots.forEach( ( containSlot ) =>
        {
            if ( containSlot.node.active )
            {
                activeContainSlots.push( containSlot );
            }
        } );
        if ( activeContainSlots.length === 0 )
        {
            return;
        }

        const startX = -2.3;
        const endX = 2.3;

        if ( activeContainSlots.length === 1 )
        {
            const singleSlotNode = activeContainSlots[ 0 ].node;
            const singleSlotPosition = singleSlotNode.position.clone();
            singleSlotPosition.x = ( startX + endX ) * 0.5;
            singleSlotNode.setPosition( singleSlotPosition );
            return;
        }

        if ( activeContainSlots.length === 2 )
        {
            const centerX = ( startX + endX ) * 0.5;
            const halfDistance = ( endX - startX ) * 0.25;
            activeContainSlots.forEach( ( containSlot, index ) =>
            {
                const direction = index === 0 ? -1 : 1;
                const slotNode = containSlot.node;
                const targetPosition = slotNode.position.clone();
                targetPosition.x = centerX + direction * halfDistance;
                slotNode.setPosition( targetPosition );
            } );
            return;
        }

        const spacing = ( endX - startX ) / ( activeContainSlots.length - 1 );
        activeContainSlots.forEach( ( containSlot, index ) =>
        {
            const slotNode = containSlot.node;
            const targetPosition = slotNode.position.clone();
            targetPosition.x = startX + spacing * index;
            slotNode.setPosition( targetPosition );
        } );
    }
    //#endregion
    //#region InitBox
    initBox (): void
    {
        this.setLayOutContainSlot();
        this.initContainSlot();

        const limitSameIdCount = 2; // Số lượng box liên tiếp không được trùng ID
        const recentIds: number[] = [];

        for ( let i = 0; i < this.containSlots.length; i++ )
        {
            let id = -1;
            let retryCount = 0;
            const maxRetries = 20;

            do
            {
                id = this.boxSpawnManager.randomBox();
                // Kiểm tra xem id có nằm trong danh sách recentIds không
                for ( let j = 0; j < recentIds.length; j++ )
                {
                    if ( recentIds[ j ] === id )
                    {
                        id = -1;
                        break;
                    }
                }
            } while ( id === -1 && retryCount++ < maxRetries );

            // Nếu vượt quá số lần thử mà vẫn trùng (trường hợp hiếm hoặc chỉ có 1 loại box), chấp nhận lấy random
            if ( id === -1 )
            {
                id = this.boxSpawnManager.randomBox();
            }

            this.createBox( id );

            // Cập nhật danh sách recentIds
            recentIds.push( id );
            if ( recentIds.length >= limitSameIdCount )
            {
                recentIds.shift();
            }
        }
    }
    //#endregion

    //#region UpdateQueueContainSlot
    updateQueueContainSlot ( containSlot: ContainSlot ): void
    {
        //loại bỏ containSlot khỏi containSlots
        this.containSlots.forEach( element =>
        {
            if ( element === containSlot )
            {
                this.containSlots.splice( this.containSlots.indexOf( element ), 1 );
            }
        } );
        //them vao cuoi
        this.containSlots.push( containSlot );
    }
    //#endregion
}


