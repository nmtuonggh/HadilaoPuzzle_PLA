import { _decorator } from 'cc';
const { ccclass } = _decorator;

@ccclass( 'GameConfig' )
export class GameConfig
{
    private static _instance: GameConfig | null = null;

    public static ItemMovingScaleMulti = 0.4;
    //#region PickItemHandler
    public static RAYCAST_DISTANCE = 100;
    public static PICK_ITEM_LAYER = 1;
    //#endregion
}
