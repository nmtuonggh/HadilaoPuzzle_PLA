import { _decorator, Component, log, Node, Vec3 } from 'cc';
import { BoxSlot } from './BoxSlot';
import { parallel, tweenUtils } from '../Utils/TweenUtils';
import { EventListener } from '../Utils/EventListener';
import { GameEvent } from '../Utils/GameEvent';
import { ContainSlot } from './ContainSlot';
import { BoxContainer } from './BoxContainer';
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
    //#endregion

    //#region Method
    isLastSlot (slot: BoxSlot): boolean
    {
        return this.slots[this.slots.length - 1] === slot;
    }
    public animComplete (): void
    {
        log("animComplete");
        tweenUtils( this.node )
            .to( 0.5, { scale: new Vec3( 0, 0, 0 ) }, { easing: 'cubicIn' } )
            .call( () =>
            {
                BoxContainer.Instance.onBoxComplete( this.containSlot );
                this.node.destroy();
            } )
            .start();
    }
    //#endregion
}


