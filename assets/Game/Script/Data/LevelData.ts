import { _decorator, Component, Node, Prefab } from 'cc';
const { ccclass, property } = _decorator;

@ccclass( 'LevelData' )
export class LevelData extends Component
{
    @property( [ Prefab ] )
    public listPrefab: Prefab[] = [];

    @property()
    public totalItem: number = 0;


}


