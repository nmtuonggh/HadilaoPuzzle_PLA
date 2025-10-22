import { _decorator, Component, easing, Node, tween, Vec3 } from 'cc';
import { parallel, tweenUtils } from '../../Utils/TweenUtils';
import { ISlot } from './ISlot';
import { Item } from '../Item';
import { ShelfContainer } from './ShelfContainer';
import { GameManager } from '../../Core/GameManager';
import { UIManager } from '../../Core/UIManager';
const { ccclass, property } = _decorator;

@ccclass( 'ShelfSlot' )
export class ShelfSlot extends Component implements ISlot
{

    //#region Field
    @property( Item )
    public linkItem: Item | null = null;
    //#endregion

    //#region Property          

    //#endregion

    //#region Method
    public addItem ( item: Item, height: number, scaleMulti: number ): void
    {
        item.node.setParent( this.node, true );
        this.linkItem = item;

        const startScale = item.node.getScale();
        const duration = 0.5;
        const endPoint = this.node.worldPosition;
        let angle;
        if ( item.node.name === "Shrim_Meat" )
        {
            angle = new Vec3( 90, 0, 0 );
        }
        else
        {
            angle = new Vec3( 0, 0, 0 );
        }

        // Tween 1: Move với cubicIn easing
        let tweenMove = tweenUtils( item.node ).to( duration, { worldPosition: endPoint, height: height }, { easing: easing.cubicIn } );
        // Tween 2: Scale với cubicOut easing
        let tweenScale = tweenUtils( item.node ).to( duration, { scale: new Vec3( scaleMulti * startScale.x, scaleMulti * startScale.y, scaleMulti * startScale.z ) }, { easing: easing.cubicOut } );
        // Tween 3: Rotate với cubicOut easing
        let tweenRotate = tweenUtils( item.node ).to( duration, { eulerAngles: new Vec3( 0, 0, 0 ) }, { easing: easing.cubicOut } );
        this.scheduleOnce( () =>
        {
            tweenScale.start();
        }, duration / 2 );


        parallel( [ tweenMove, tweenRotate ] )
            .call( () =>
            {
                item.node.setParent( this.node, true );
                if ( ShelfContainer.Instance.isFull() )
                {
                    UIManager.instance.showLoseUI();
                }
            } )
            .start();
    }

    //#endregion
}


