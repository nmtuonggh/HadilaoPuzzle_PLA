import { _decorator, Vec3 } from 'cc';
const { ccclass } = _decorator;

@ccclass( 'GameConfig' )
export class GameConfig
{
    private static _instance: GameConfig | null = null;

    public static ItemMovingScaleMulti = 0.6;
    //#region PickItemHandler
    public static RAYCAST_DISTANCE = 100;
    public static PICK_ITEM_LAYER = 1;
    //#endregion

    //#region Item
    public static ITEM_MOVE_HEIGHT = 8;
    public static ITEM_MOVE_SHELF_TO_BOX_HEIGHT = 3;
    public static ITEM_START_SCALE = new Vec3( 1.1, 1.1, 1.1 );
    //#endregion

    //#region Physics
    public static ARCHIMEDES_FORCE_MULTIPLIER = 50;
    public static WATER_LEVEL = -3.3;
    public static GRAVITY_MULTIPLIER = 10;
    // Tăng max velocity để cho phép chuyển động mượt mà hơn
    public static MAX_VELOCITY = 15;
    public static MAX_ANGULAR_VELOCITY = 10;
    // Giảm boiling force để tạo chuyển động nhẹ nhàng thay vì giật cục
    public static BOILING_FORCE_MULTIPLIER = 15;
    //#endregion

    //#region RigidBodyDynamic
    // Tăng mass để vật ổn định hơn, không bị văng bởi force nhỏ
    public static MASS = 50;
    // Tăng damping để smooth motion, giảm dao động
    public static LINEAR_DAMPING = 0.7;
    public static ANGULAR_DAMPING = 0.999;
    public static ANGULAR_DAMPING_SINKING = 1;

    public static LINEAR_FACTOR = new Vec3( 1, 1, 1 );
    public static ANGULAR_FACTOR = new Vec3( 1, 1, 1 );
    //#endregion



    //#region Box
    public static BOX_ANIM_COMPLETE_SCALE = 0.3;

    public static NEW_BOX_ANIM_IN_DURATION = 0.2;
    public static NEW_BOX_ANIM_IN_HEIGHT = 2;


    //#endregion
}
