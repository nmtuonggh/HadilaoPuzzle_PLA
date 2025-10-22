import { _decorator, Component, Label, log, Node, Vec3 } from 'cc';
import { parallel, tweenUtils } from '../Utils/TweenUtils';
import { BoxSlot } from './Container/BoxSlot';
import { ContainSlot } from './Container/ContainSlot';
import { BoxContainer } from './Container/BoxContainer';
import { AudioManager } from '../Audio/AudioManager';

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
    @property( Node )
    modelNode: Node | null = null;
    @property( Label )
    labelNode: Label | null = null;

    currenItem : number = 0;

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
        log( "animComplete" );
        AudioManager.instance.playOderComplete();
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


