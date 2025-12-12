import { _decorator, Component, MeshRenderer, Node, Material, Enum, Collider, ERigidBodyType, BoxCollider, SphereCollider, CylinderCollider, log, Sprite, SpriteFrame, Vec3 } from 'cc';
import { BoxContainer } from './Container/BoxContainer';
import { ShelfContainer } from './Container/ShelfContainer';
import { GameConfig } from '../Core/GameConfig';
import { FloatingItem } from './ItemState/FloatingItem';
import { LinePoint } from './Pot/LinePoint';
import { LevelController } from '../Core/LevelController';
import { GameManager } from '../Core/GameManager';
import { AudioManager } from '../Audio/AudioManager';
const { ccclass, property } = _decorator;

export enum ItemState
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
    @property( { type: Enum( ItemState ) } )
    private state: ItemState = ItemState.Sinking;
    @property( SpriteFrame )
    private sprite: SpriteFrame | null = null;

    public linePost: LinePoint | null = null;

    private floatingItem: FloatingItem | null = null;
    //#endregion

    //#region Property
    public get Id ()
    {
        return this.id;
    }
    public set Id ( value: number )
    {
        this.id = value;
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
    public async onPick (): Promise<void>
    {
        if ( this.state !== ItemState.Floating ) return;
        // Thử tìm BoxSlot phù hợp trong BoxContainer
        const boxContainer = BoxContainer.Instance;
        const availableBoxSlot = boxContainer.findSlotForItem( this.id );
        if ( availableBoxSlot )
        {
            this.handleItemMove( availableBoxSlot );
            return;
        }

        // Nếu không tìm thấy BoxSlot phù hợp, thử tìm ShelfSlot
        const shelfContainer = ShelfContainer.Instance;
        const availableShelfSlot = shelfContainer.findShelfSlot();
        if ( availableShelfSlot )
        {
            this.handleItemMove( availableShelfSlot );
        }
    }

    private handleItemMove ( slot: any ): void
    {
        if ( !this.floatingItem || !this.floatingItem.isValid )
        {
            return;
        }

        if ( GameManager.Instance.checkLastItemToStore() ) return;
        AudioManager.instance.playPickItem();

        this.switchState( ItemState.Moveving );
        slot.addItem( this, GameConfig.ITEM_MOVE_HEIGHT, GameConfig.ItemMovingScaleMulti );
        this.linePost?.onPickItem( this.node );
        LevelController.Instance.spawnNewItem();
        GameManager.Instance.pickedItem++;

    }
    //#endregion

    //#region SwitchState
    public switchState ( state: ItemState ): void
    {
        if ( !this.floatingItem || !this.floatingItem.isValid )
        {
            return;
        }

        this.state = state;

        const rigidBody = this.floatingItem.RigidBody;
        if ( !rigidBody || !rigidBody.isValid )
        {
            return;
        }

        switch ( this.state )
        {
            case ItemState.None:
                rigidBody.setLinearVelocity( new Vec3() );
                rigidBody.setAngularVelocity( new Vec3() );
                rigidBody.type = ERigidBodyType.KINEMATIC;
                rigidBody.useGravity = false;
                rigidBody.allowSleep = true;
                this.setColliderState( false );
                this.floatingItem.enabled = false;
                break;
            case ItemState.Sinking:
                rigidBody.setLinearVelocity( new Vec3() );
                rigidBody.setAngularVelocity( new Vec3() );
                rigidBody.type = ERigidBodyType.KINEMATIC;
                rigidBody.useGravity = false;
                rigidBody.allowSleep = true;
                this.setColliderState( false );
                this.floatingItem.enabled = false;
                rigidBody.angularDamping = GameConfig.ANGULAR_DAMPING_SINKING;
                break;
            case ItemState.Floating:
                rigidBody.type = ERigidBodyType.DYNAMIC;
                rigidBody.mass = GameConfig.MASS;
                rigidBody.linearDamping = GameConfig.LINEAR_DAMPING;
                rigidBody.angularDamping = GameConfig.ANGULAR_DAMPING;
                rigidBody.useGravity = false;
                rigidBody.linearFactor = GameConfig.LINEAR_FACTOR;
                rigidBody.angularFactor = GameConfig.ANGULAR_FACTOR;
                rigidBody.allowSleep = false;
                this.setColliderState( true );
                this.floatingItem.enabled = true;
                //console.log( this.node.name + "Switch to Floating" );
                break;
            case ItemState.Moveving:
                if ( rigidBody && rigidBody.isValid ) rigidBody.destroy();
                this.floatingItem.enabled = false;
                this.floatingItem.destroy();
                this.floatingItem = null;
                this.setColliderState( false );
                //console.log( this.node.name + "Switch to Moveving" );
                break;
            default:
                throw new Error( 'Invalid ItemState value' );
        }
    }
    //#endregion

    setColliderState ( state: boolean ): void
    {
        this.node.getComponents( BoxCollider ).forEach( ( collider ) =>
        {
            collider.enabled = state;
        } )
        this.node.getComponents( SphereCollider ).forEach( ( collider ) =>
        {
            collider.enabled = state;
        } )
        this.node.getComponents( CylinderCollider ).forEach( ( collider ) =>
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

    removeCollider: boolean = false;
    get RemoveCollider (): boolean
    {
        return false;
    }
    @property()
    set RemoveCollider ( value: boolean )
    {
        this.removeAllCollider();
        this.removeCollider = false;
    }

    removeAllCollider (): void
    {
        this.node.getComponents( BoxCollider ).forEach( ( collider ) =>
        {
            collider.destroy();
        } )
        this.node.getComponents( SphereCollider ).forEach( ( collider ) =>
        {
            collider.destroy();
        } )
        this.node.getComponents( CylinderCollider ).forEach( ( collider ) =>
        {
            collider.destroy();
        } )
    }
    //#endregion
}


