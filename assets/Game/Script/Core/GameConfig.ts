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

    //#region Item
    public static ITEM_MOVE_HEIGHT = 8;
    public static ITEM_MOVE_SHELF_TO_BOX_HEIGHT = 3;

    //#endregion

    //#region Box
    public static BOX_ANIM_COMPLETE_SCALE = 0.3;

    public static NEW_BOX_ANIM_IN_DURATION = 0.2;
    public static NEW_BOX_ANIM_IN_HEIGHT = 2;

    
    //#endregion
}
