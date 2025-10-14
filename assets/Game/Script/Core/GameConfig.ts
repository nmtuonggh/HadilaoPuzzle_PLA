import { _decorator, Vec3 } from 'cc';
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

    //#region Physics
    public static ARCHIMEDES_FORCE_MULTIPLIER = 1.75;
    public static WATER_LEVEL = -2;
    public static GRAVITY_MULTIPLIER = 5;
    public static MAX_VELOCITY = 0.25;
    public static MAX_ANGULAR_VELOCITY = 0.5;
    public static BOILING_FORCE_MULTIPLIER = 10;
    //#endregion

    //#region RigidBodyDynamic
    public static MASS = 2;
    public static LINEAR_DAMPING = 0.1;
    public static ANGULAR_DAMPING = 0.1;
    public static LINEAR_FACTOR = new Vec3( 1, 1, 1 );
    public static ANGULAR_FACTOR = new Vec3( 1, 1, 1 );
    //#endregion



    //#region Box
    public static BOX_ANIM_COMPLETE_SCALE = 0.3;

    public static NEW_BOX_ANIM_IN_DURATION = 0.2;
    public static NEW_BOX_ANIM_IN_HEIGHT = 2;


    //#endregion
}
