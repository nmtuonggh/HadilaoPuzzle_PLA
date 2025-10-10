import { _decorator, Component, Node } from 'cc';
import { LinePoint } from './LinePoint';
const { ccclass, property } = _decorator;

@ccclass( 'Pot' )
export class Pot extends Component
{
    //#region Field
    @property([LinePoint])
    private linePoints: LinePoint[] = [];
    //#endregion

    //#region Property
    public get LinePoints (): LinePoint[]
    {
        return this.linePoints;
    }
    //#endregion

    //#region Method
    
    //#endregion
}


