import { _decorator, Component, Node, Prefab, instantiate } from 'cc';
const { ccclass, property } = _decorator;

@ccclass( 'LevelData' )
export class LevelData extends Component
{
    //#region Fields
    @property( [ Prefab ] )
    itemPool: Prefab[] = [];

    @property()
    itemCount: number = 0;

    @property( Node )
    pool: Node = null;

   


}


