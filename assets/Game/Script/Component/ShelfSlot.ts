import { _decorator, Component, easing, Node, tween, Vec3 } from 'cc';
import { ISlot } from './ISlot';
import { Item } from './Item';
const { ccclass, property } = _decorator;

@ccclass( 'ShelfSlot' )
export class ShelfSlot extends Component implements ISlot
{

    //#region Field
    @property( Node )
    public linkItem: Item | null = null;
    //#endregion

    //#region Property          

    //#endregion

    //#region Method
    public addItem ( item: Item ): void
    {
        this.linkItem = item;

        const duration = 0.5;
        const endPoint = this.node.worldPosition;

        // Tween 1: Move với cubicIn easing
        let tweenMove = tween( item.node ).to( duration, { worldPosition: endPoint }, { easing: easing.cubicIn } );
        // Tween 2: Scale với cubicOut easing
        let tweenScale = tween( item.node ).to( duration, { scale: new Vec3( 0.5, 0.5, 0.5 ) }, { easing: easing.cubicOut } );
        // Tween 3: Rotate với cubicOut easing
        let tweenRotate = tween( item.node ).to( duration, { eulerAngles: new Vec3( 0, 0, 0 ) }, { easing: easing.cubicOut } );

        tween( item.node )
            .parallel( tweenMove, tweenScale, tweenRotate )
            .call( () =>
            {

            } )
            .start();
    }
    //#endregion
}


