import { _decorator, Component, Node } from 'cc';
import { BoxSlot } from './BoxSlot';
const { ccclass, property } = _decorator;

@ccclass( 'Box' )
export class Box extends Component
{
    //#region Field
    @property( [ BoxSlot ] )
    private slots: BoxSlot[] = [];
    @property()
    private id: number = 0;
    //#endregion

    //#region Property
    public get Id ()
    {
        return this.id;
    }

    public get Slots(): BoxSlot[]
    {
        return this.slots;
    }
    //#endregion

    //#region Method

    //#endregion
}


