import { _decorator, Camera, Component, EventTouch, geometry, input, Input, Material, Node, PhysicsSystem } from 'cc';
import { Item } from '../Component/Item';
import { GameConfig } from '../Core/GameConfig';
import { PlayableAdsManager } from 'db://assets/IkamePLA/PAIkame/base-script/PlayableAds/PlayableAdsManager';
import { TutorialController } from '../Core/TutorialController';
const { ccclass, property } = _decorator;

@ccclass( 'PickItemHandler' )
export class PickItemHandler extends Component
{
    //#region Field
    @property( Camera )
    private gamePlayCamera: Camera | null = null;
    @property( Material )
    private outlineMaterial: Material | null = null;
    @property( Material )
    private defaultMaterial: Material | null = null;


    private currentItem: Node | null = null;
    //#endregion

    //#region Property
    //#endregion
    
    //#region Method
    protected onLoad (): void
    {
        input.on( Input.EventType.TOUCH_START, this.onTouchStart, this );
        input.on( Input.EventType.TOUCH_MOVE, this.onTouchMove, this );
        input.on( Input.EventType.TOUCH_END, this.onTouchEnd, this );
    }

    private onTouchStart ( event: EventTouch ): void
    {
        PlayableAdsManager.Instance().ActionFirstClicked();
        TutorialController.Instance.disableAllTutoNode();
        const ray = this.createRay( event );
        this.checkRayCastHit( ray );
    }

    private onTouchMove ( event: EventTouch ): void
    {
        const ray = this.createRay( event );
        this.checkRayCastHit( ray );
    }

    private onTouchEnd ( event: EventTouch ): void
    {
        if ( !this.currentItem ) return;
        this.currentItem.getComponent( Item )?.onPick();
        this.turnOffOutline( this.currentItem );
        this.currentItem = null;
    }


    //#region CheckRayCastHit
    private checkRayCastHit ( ray: geometry.Ray ): void
    {
        const distance = GameConfig.RAYCAST_DISTANCE;
        const mask = 1 << GameConfig.PICK_ITEM_LAYER;
        if ( PhysicsSystem.instance.raycastClosest(
            ray,
            mask,
            distance ) )
        {
            const result = PhysicsSystem.instance.raycastClosestResult;
            const item = result.collider.node.getComponent( Item );

            if ( !result ) return;
            if ( !item ) return;
            if ( result.collider.node === this.currentItem ) return;

            this.stopPick( this.currentItem );
            this.currentItem = result.collider.node;
            this.turnOnOutline( result.collider.node );
        }
        else
        {
            this.stopPick( this.currentItem );
        }
    }
    //#endregion

    //#region Create Ray
    private createRay ( event: EventTouch ): geometry.Ray
    {
        const ray = new geometry.Ray();
        this.gamePlayCamera.screenPointToRay( event.getLocationX(), event.getLocationY(), ray );
        return ray;
    }

    //#endregion

    //#region Stop Pick
    private stopPick ( node: Node ): void
    {
        // Tắt outline của item hiện tại nếu có
        if ( !node ) return;
        this.turnOffOutline( node );
        this.currentItem = null;

    }
    //#endregion

    //#region Outline Methods
    private turnOnOutline ( node: Node ): void
    {
        // const item = node.getComponent( Item );
        // if ( !item ) return;
        // item.setMaterial( this.outlineMaterial );
    }

    private turnOffOutline ( node: Node ): void
    {
        // if ( !node ) return;
        // const item = node.getComponent( Item );
        // if ( !item ) return;
        // item.setMaterial( this.defaultMaterial );
    }
    //#endregion
}


