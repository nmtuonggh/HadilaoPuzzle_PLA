import { _decorator, Component, MeshRenderer, Node, Material, Enum, Collider, ERigidBodyType } from 'cc';
import { BoxContainer } from './Container/BoxContainer';
import { ShelfContainer } from './Container/ShelfContainer';
import { GameConfig } from '../Core/GameConfig';
import { FloatingItem } from './ItemState/FloatingItem';
import { ItemData } from '../Data/LevelData';
const { ccclass, property } = _decorator;

enum ItemState
{
    Sinking = 1,  // Chìm
    Floating = 2, 
    Moveving = 3,
    None = 5, // Trên mặt nước (surface)
}
Enum( ItemState );

@ccclass( 'Item' )
export class Item extends Component
{
    //#region Field
    @property()
    private id: number = 0;
    @property()
    private state: ItemState = ItemState.Sinking;


    private floatingItem: FloatingItem;
    //#endregion

    //#region Property
    public get Id ()
    {
        return this.id;
    }
    //#endregion

    //#region CC Method
    protected onLoad (): void
    {
        this.floatingItem = this.node.getComponent( FloatingItem );
    }

    protected start (): void
    {
        //this.switchState( ItemState.Floating );
    }
    //#endregion

    //#region Method

    //#region OnPick
    public onPick (): void
    {
        // Thử tìm BoxSlot phù hợp trong BoxContainer
        this.switchState( ItemState.Moveving );

        const boxContainer = BoxContainer.Instance;
        const availableBoxSlot = boxContainer.findSlotForItem( this.id );
        if ( availableBoxSlot )
        {
            availableBoxSlot.addItem( this, GameConfig.ITEM_MOVE_HEIGHT, GameConfig.ItemMovingScaleMulti );
            return;
        }

        // Nếu không tìm thấy BoxSlot phù hợp, thử tìm ShelfSlot
        const shelfContainer = ShelfContainer.Instance;
        if ( shelfContainer )
        {
            const availableShelfSlot = shelfContainer.findShelfSlot();
            if ( availableShelfSlot )
            {
                availableShelfSlot.addItem( this, GameConfig.ITEM_MOVE_HEIGHT, GameConfig.ItemMovingScaleMulti );
                return;
            }
        }
    }
    //#endregion

    //#region SwitchState
    public switchState ( state: ItemState ): void
    {
        this.state = state;

        switch ( this.state )
        {
            case ItemState.None:
                this.floatingItem.RigidBody.type = ERigidBodyType.KINEMATIC;
                this.setColliderState( false );
                this.floatingItem.enabled = false;
                break;
            case ItemState.Sinking:
                this.floatingItem.RigidBody.type = ERigidBodyType.KINEMATIC;
                this.setColliderState( false );
                this.floatingItem.enabled = false;
                break;
            case ItemState.Floating:
                this.floatingItem.RigidBody.type = ERigidBodyType.DYNAMIC;
                this.floatingItem.RigidBody.mass = GameConfig.MASS;
                this.floatingItem.RigidBody.linearDamping = GameConfig.LINEAR_DAMPING;
                this.floatingItem.RigidBody.angularDamping = GameConfig.ANGULAR_DAMPING;
                this.floatingItem.RigidBody.useGravity = false;
                this.floatingItem.RigidBody.linearFactor = GameConfig.LINEAR_FACTOR;
                this.floatingItem.RigidBody.angularFactor = GameConfig.ANGULAR_FACTOR;
                this.setColliderState( true );
                this.floatingItem.enabled = true;
                break;
            case ItemState.Moveving:
                if ( this.floatingItem.RigidBody ) this.floatingItem.RigidBody.destroy();
                if ( this.floatingItem ) this.floatingItem.destroy();
                this.setColliderState( false );
                break;
            default:
                throw new Error( 'Invalid ItemState value' );
        }
    }
    //#endregion

    setColliderState ( state: boolean ): void
    {
        this.node.getComponentsInChildren( Collider ).forEach( ( collider ) =>
        {
            collider.enabled = state;
        } )
    }

    public setMaterial ( material: Material ): void
    {
        let meshRenderers = this.node.getComponentsInChildren( MeshRenderer );
        for ( const meshRenderer of meshRenderers )
        {
            meshRenderer.material = material;
        }
    }
    //#endregion
}


