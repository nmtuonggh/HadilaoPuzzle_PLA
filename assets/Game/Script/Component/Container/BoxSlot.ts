import { _decorator, Component, easing, Node, tween, Vec3 } from 'cc';
import { ISlot } from './ISlot';
import { Item } from '../Item';
import { Box } from '../Box';
import { parallel, tweenUtils } from '../../Utils/TweenUtils';
const { ccclass, property } = _decorator;

@ccclass( 'BoxSlot' )
export class BoxSlot extends Component implements ISlot
{
    //#region Field
    @property( Node )
    public linkItem: Item | null = null;

    public box: Box | null = null;
    //#endregion

    //#region Property

    //#endregion

    //#region Method
    protected onLoad (): void
    {
        this.box = this.node.parent.getComponent( Box );
    }

    public addItem ( item: Item , height: number, scaleMulti: number): void
    {
        this.linkItem = item;

        const startScale = item.node.getScale();
        const duration = 0.5;
        const endPoint = this.node.worldPosition;
        let tweenMove = tweenUtils( item.node ).to( duration, { worldPosition: endPoint, height: height }, { easing: easing.cubicIn } );
        let tweenScale = tweenUtils( item.node ).to( duration, { scale: new Vec3( scaleMulti * startScale.x, scaleMulti * startScale.y, scaleMulti * startScale.z ) }, { easing: easing.cubicOut } );
        let tweenRotate;
        if(item.node.name === "Shrim_Meat")
        {
            tweenRotate = tweenUtils( item.node ).to( duration, { eulerAngles: new Vec3( 90, 0, 0 ) }, { easing: easing.cubicOut } );
        }
        else
        {
            tweenRotate = tweenUtils( item.node ).to( duration, { eulerAngles: new Vec3( 0, 0, 0 ) }, { easing: easing.cubicOut } );
        }
        this.scheduleOnce( () =>
        {
            tweenScale.start();
        }, duration / 2 );


        parallel( [ tweenMove, tweenRotate ] )
            .call( () =>
            {
                item.node.setParent( this.node, true );
                if ( this.box.isLastSlot( this ) )
                {
                    this.box.animComplete();
                }
            } )
            .start();
    }

    //#endregion
}
