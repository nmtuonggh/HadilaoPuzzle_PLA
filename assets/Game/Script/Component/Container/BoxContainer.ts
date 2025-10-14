import { _decorator, Component, instantiate, Node, Prefab } from 'cc';
import { ContainSlot } from './ContainSlot';
import { BoxSlot } from './BoxSlot';
import { ShelfContainer } from './ShelfContainer';
import { Box } from '../Box';
import { tweenUtils } from '../../Utils/TweenUtils';
import { GameConfig } from '../../Core/GameConfig';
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
    @property( Prefab )
    private boxPrefab: Prefab | null = null;
    @property( Node )
    private spawnPosition: Node | null = null;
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

    public onBoxComplete ( containSlot: ContainSlot ): void
    {
        containSlot.Box = null;
        this.createBox();
    }

    //#region Create Box
    createBox (): void
    {
        const boxNode = instantiate( this.boxPrefab );
        const box = boxNode.getComponent( Box );
        box.Id = 0;
        boxNode.setParent( this.spawnPosition );
        boxNode.setPosition( 0, 0, 0 );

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

    //#region InitContainSlot
    initContainSlot (): void
    {
        this.containSlots = [];
        this.node.getComponentsInChildren( ContainSlot ).forEach( ( containSlot ) =>
        {
            this.containSlots.push( containSlot );
        } );
    }

    //#endregion

    //#region InitBox
    initBox (): void
    {
        this.initContainSlot();
        this.containSlots.forEach( ( containSlot ) =>
        {
            this.createBox();
        } );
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


