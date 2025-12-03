import { _decorator, Component, Label, log, Node, SpriteFrame, SpriteRenderer, Vec3 } from 'cc';
import { parallel, sequential, tweenUtils } from '../Utils/TweenUtils';
import { BoxSlot } from './Container/BoxSlot';
import { ContainSlot } from './Container/ContainSlot';
import { BoxContainer } from './Container/BoxContainer';
import { AudioManager } from '../Audio/AudioManager';
import { EventDispatcher } from 'db://assets/_iKame/scripts/designPatterns/observer/EventDispatcher';
import { EventName } from 'db://assets/_iKame/scripts/designPatterns/observer/EventName';

const { ccclass, property } = _decorator;

@ccclass( 'Box' )
export class Box extends Component
{
    //#region Field
    @property( [ BoxSlot ] )
    private slots: BoxSlot[] = [];
    @property()
    private id: number = 0;
    @property( ContainSlot )
    private containSlot: ContainSlot | null = null;
    @property( SpriteRenderer )
    spriteFrame: SpriteRenderer | null = null;
    @property( Label )
    labelNode: Label | null = null;
    @property( Node )
    oderNode: Node | null = null;
    @property( Node )
    doneNode: Node | null = null;
    currenItem: number = 0;

    //#endregion

    //#region Property
    public get Id ()
    {
        return this.id;
    }
    public set Id ( id: number )
    {
        this.id = id;
    }

    public get Slots (): BoxSlot[]
    {
        return this.slots;
    }

    public get ContainSlot (): ContainSlot
    {
        return this.containSlot;
    }

    public set ContainSlot ( containSlot: ContainSlot )
    {
        this.containSlot = containSlot;
    }
    //#endregion

    public updateLabel (): void
    {
        this.currenItem++;
        this.labelNode.string = this.currenItem.toString() + "/" + this.slots.length;
    }

    //#region Method
    isLastSlot ( slot: BoxSlot ): boolean
    {
        return this.slots[ this.slots.length - 1 ] === slot;
    }
    public animComplete (): void
    {

        //textAnimation
        EventDispatcher.dispatch( EventName.PlayRandomTextAnimation );
        tweenUtils( this.doneNode )
            .to( 0.1, { scale: new Vec3( 1, 1, 1 ) }, { easing: 'backIn' } )
            .start();
        log( "animComplete" );
        AudioManager.instance.playOderComplete();

        let tween1 = tweenUtils( this.oderNode )
            .to( 0.25, { scale: new Vec3( 0, 0, 0 ) }, { easing: 'backIn' } );
        let tween2 = tweenUtils( this.node )
            .to( 0.8, { position: this.node.getPosition().add3f( 0, 1, -0.5 ) }, { easing: 'backOut' } );
        let tween3 = tweenUtils( this.node )
            .to( 0.5, { position: this.node.getPosition().add3f( 10, 1, 0 ), height: 2 }, { easing: 'cubicIn' } );

        // Chạy 3 tweens theo thứ tự: tween1 -> tween2 -> tween3
        sequential( [ tween1, tween2, tween3 ] )
            .call( () =>
            {
                BoxContainer.Instance.onBoxCompleted( this.containSlot );
                this.node.destroy();
            } )
            .start();
    }

    //#endregion
}


