import { _decorator, Component, easing, Node, tween, Vec3 } from 'cc';
import { ISlot } from './ISlot';
import { Item } from './Item';
import { parallel, tweenUtils } from '../Utils/TweenUtils';
import { GameConfig } from '../Core/GameConfig';
const { ccclass, property } = _decorator;

@ccclass( 'BoxSlot' )
export class BoxSlot extends Component implements ISlot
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

        const startScale = item.node.getScale();
        const duration = 0.5;
        const endPoint = this.node.worldPosition;

        // Tween 1: Move với cubicIn easing
        let tweenMove = tweenUtils( item.node ).to( duration, { worldPosition: endPoint, height: 20 }, { easing: easing.cubicIn } );
        // Tween 2: Scale với cubicOut easing
        let tweenScale = tweenUtils( item.node ).to( duration, { scale: new Vec3( GameConfig.ItemMovingScaleMulti * startScale.x, GameConfig.ItemMovingScaleMulti * startScale.y, GameConfig.ItemMovingScaleMulti * startScale.z ) }, { easing: easing.cubicOut } );
        // Tween 3: Rotate với cubicOut easing
        let tweenRotate = tweenUtils( item.node ).to( duration, { eulerAngles: new Vec3( 0, 0, 0 ) }, { easing: easing.cubicOut } );
        this.scheduleOnce( () =>
        {
            tweenScale.start();
        }, duration / 2 );
        parallel( [ tweenMove, tweenRotate ] )
            .call( () =>
            {

            } )
            .start();
    }
    //#endregion
}
