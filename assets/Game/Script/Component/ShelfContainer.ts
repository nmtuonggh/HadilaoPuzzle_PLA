import { _decorator, Component, Node } from 'cc';
const { ccclass, property } = _decorator;

@ccclass( 'ShelfContainer' )
export class ShelfContainer extends Component
{
    //#region Field
    @property( [ Node ] )
    private slots: Node[] = [];
    //#endregion

    //#region Property
    //#endregion

    //#region Method
    //#endregion
}


