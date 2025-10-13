import { _decorator, Component, Node } from 'cc';
import { LevelData } from './LevelData';
const { ccclass, property } = _decorator;

@ccclass( 'LevelController' )
export class LevelController extends Component
{
    //#region Fields
    @property( LevelData )
    levelData: LevelData = null;
    //#endregion

    //#region Methods
    start()
    {
    }

    update( deltaTime: number )
    {
    }
    //#endregion
}


