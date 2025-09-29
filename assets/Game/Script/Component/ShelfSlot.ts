import { _decorator, Component, Node } from 'cc';
import { ISlot } from './ISlot';
const { ccclass, property } = _decorator;

@ccclass( 'ShelfSlot' )
export class ShelfSlot extends Component implements ISlot
{
    //#region Field
    @property( Node )
    public linkItem: Node | null = null;
    //#endregion

    //#region Property

    //#endregion

    //#region Method
}


