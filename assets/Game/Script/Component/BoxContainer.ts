import { _decorator, Component, Node } from 'cc';
import { ContainSlot } from './ContainSlot';
import { BoxSlot } from './BoxSlot';
const { ccclass, property } = _decorator;

@ccclass( 'BoxContainer' )
export class BoxContainer extends Component
{
    //#region Singleton
    private static _instance: BoxContainer | null = null;

    public static get Instance(): BoxContainer | null
    {
        return BoxContainer._instance;
    }
    //#endregion

    //#region Field
    @property( [ ContainSlot ] )
    private containSlots: ContainSlot[] = [];
    //#endregion

    //#region Property
    public get ContainSlots(): ContainSlot[]
    {
        return this.containSlots;
    }
    //#endregion

    //#region Lifecycle
    protected onLoad(): void
    {
        if ( BoxContainer._instance === null )
        {
            BoxContainer._instance = this;
        }
        else
        {
            console.warn( "Multiple BoxContainer instances detected. Only one should exist." );
        }
    }

    protected onDestroy(): void
    {
        if ( BoxContainer._instance === this )
        {
            BoxContainer._instance = null;
        }
    }
    //#endregion

    //#region Method
    /**
     * Tìm BoxSlot trống đầu tiên trong Box có ID trùng với itemId
     * @param itemId ID của item cần tìm slot
     * @returns BoxSlot trống nếu tìm thấy, null nếu không tìm thấy
     */
    public findSlotForItem( itemId: number ): BoxSlot | null
    {
        // Duyệt qua tất cả các ContainSlot
        for ( const containSlot of this.containSlots )
        {
            const box = containSlot.Box;
            // Kiểm tra nếu box tồn tại và có id trùng với itemId
            if ( box && box.Id === itemId )
            {
                // Duyệt qua tất cả các BoxSlot trong box này
                for ( const boxSlot of box.Slots )
                {
                    // Kiểm tra nếu boxSlot chưa có linkItem
                    if ( !boxSlot.linkItem )
                    {
                        return boxSlot;
                    }
                }
            }
        }   
        return null; 
    }
    //#endregion
}


