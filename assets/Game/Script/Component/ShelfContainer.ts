import { _decorator, Component, Node } from 'cc';
import { ShelfSlot } from './ShelfSlot';
const { ccclass, property } = _decorator;

@ccclass( 'ShelfContainer' )
export class ShelfContainer extends Component
{
    //#region Singleton
    private static _instance: ShelfContainer | null = null;

    public static get Instance(): ShelfContainer | null
    {
        return ShelfContainer._instance;
    }
    //#endregion

    //#region Field
    @property( [ ShelfSlot ] )
    private slots: ShelfSlot[] = [];
    //#endregion

    //#region Property
    public get Slots(): ShelfSlot[]
    {
        return this.slots;
    }
    //#endregion

    //#region Lifecycle
    protected onLoad(): void
    {
        if ( ShelfContainer._instance === null )
        {
            ShelfContainer._instance = this;
        }
    }

    protected onDestroy(): void
    {
        if ( ShelfContainer._instance === this )
        {
            ShelfContainer._instance = null;
        }
    }
    //#endregion

    //#region Method
    /**
     * Tìm ShelfSlot trống đầu tiên
     * @returns ShelfSlot trống nếu tìm thấy, null nếu không tìm thấy
     */
    public findShelfSlot(): ShelfSlot | null
    {
        // Duyệt qua tất cả các ShelfSlot
        for ( const shelfSlot of this.slots )
        {
            // Kiểm tra nếu shelfSlot chưa có linkItem
            if ( !shelfSlot.linkItem )
            {
                return shelfSlot;
            }
        }
        
        return null; // Không tìm thấy slot trống
    }
    //#endregion
}


