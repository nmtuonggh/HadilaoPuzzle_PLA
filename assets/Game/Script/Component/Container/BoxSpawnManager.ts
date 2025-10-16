import { _decorator, Component, Node, Prefab } from 'cc';
import { ItemFactory } from '../../Core/ItemFactory';
import { LevelData } from '../../Data/LevelData';
const { ccclass, property } = _decorator;

export interface BoxData
{
    itemTypeIndex: number;  // Index của loại item
    boxCount: number;       // Số lượng box cho loại item này
    totalItems: number;     // Tổng số items cho loại này
}

@ccclass( 'BoxSpawnManager' )
export class BoxSpawnManager extends Component
{
    //#region Fields
    @property( ItemFactory )
    private itemFactory: ItemFactory = null!;
    @property( LevelData )
    private levelData: LevelData = null!;

    private boxSpawnList: number[] = [];

    private boxDataList: BoxData[] = [];
    private totalBoxCount: number = 0;
    private currentItemData: number[] = [];
    //#endregion

    //#region Methods


    public initializeBoxData (): void
    {
        this.calculateBoxCounts();
        this.boxSpawnList = this.generateShuffledBoxList();
        //clone spawn order
        this.currentItemData = this.itemFactory.SpawnOrder.slice();
    }

    //#region CalculateBoxCounts
    /**
     * Tính toán số lượng box cho mỗi loại item
     * Logic: mỗi 3 item cùng loại = 1 box
     */
    public calculateBoxCounts (): BoxData[]
    {
        const itemCounts = this.levelData.getItemCounts();
        const boxDataList: BoxData[] = [];

        for ( let i = 0; i < itemCounts.length; i++ )
        {
            const totalItems = itemCounts[ i ];
            const boxCount = Math.floor( totalItems / 3 ); // Mỗi 3 item = 1 box

            if ( boxCount > 0 )
            {
                const boxData: BoxData = {
                    itemTypeIndex: i,
                    boxCount: boxCount,
                    totalItems: totalItems
                };
                boxDataList.push( boxData );
            }
        }

        this.boxDataList = boxDataList;
        this.totalBoxCount = boxDataList.reduce( ( sum, data ) => sum + data.boxCount, 0 );

        return boxDataList;
    }
    //#endregion

    //#region GenerateBoxList
    /**
     * Tạo danh sách box theo thứ tự item type index
     * Trả về array các số đại diện cho item type index của từng box
     */
    public generateBoxList (): number[]
    {
        if ( this.boxDataList.length === 0 )
        {
            this.calculateBoxCounts();
        }

        const boxList: number[] = [];

        // Tạo danh sách box theo từng loại
        for ( const boxData of this.boxDataList )
        {
            for ( let i = 0; i < boxData.boxCount; i++ )
            {
                boxList.push( boxData.itemTypeIndex );
            }
        }

        return boxList;
    }
    //#endregion

    //#region GenerateShuffledBoxList
    /**
     * Tạo danh sách box đã được xáo trộn
     */
    public generateShuffledBoxList (): number[]
    {
        const boxList = this.generateBoxList();

        // Xáo trộn danh sách box
        for ( let i = boxList.length - 1; i > 0; i-- )
        {
            const j = Math.floor( Math.random() * ( i + 1 ) );
            [ boxList[ i ], boxList[ j ] ] = [ boxList[ j ], boxList[ i ] ];
        }

        return boxList;
    }
    //#endregion

    //#region GetBoxDataList
    /**
     * Lấy thông tin chi tiết về box data
     */
    public getBoxDataList (): BoxData[]
    {
        return [ ...this.boxDataList ]; // Return copy để tránh mutation
    }

    /**
     * Lấy tổng số box
     */
    public getTotalBoxCount (): number
    {
        return this.totalBoxCount;
    }


    //#endregion

    //#region PredictNextBoxes
    public getNextItems ( count: number = 9 ): number[]
    {
        return this.itemFactory.getXItemsNext( count );
    }


    //#endregion

    //#region GetFirstItems
    /**
     * Lấy id của x item đầu tiên trong currentItemData
     * @param count Số lượng item cần lấy
     * @returns Array chứa id của x item đầu tiên
     */
    public getFirstItems ( count: number ): number[]
    {
        if ( count <= 0 )
        {
            console.warn( `BoxSpawnManager.getFirstItems: count phải > 0, nhận được: ${ count }` );
            return [];
        }

        if ( this.currentItemData.length === 0 )
        {
            console.warn( 'BoxSpawnManager.getFirstItems: currentItemData rỗng' );
            return [];
        }

        // Lấy tối đa count item hoặc tất cả item nếu count > length
        const itemsToGet = Math.min( count, this.currentItemData.length );
        const firstItems = this.currentItemData.slice( 0, itemsToGet );

        return firstItems;
    }

    public getMostFrequentColorsInFirstItems ( count: number, topCount: number = 3 ): { itemId: number, frequency: number, percentage: number }[]
    {
        const firstItems = this.getFirstItems( count );

        if ( firstItems.length === 0 )
        {
            console.warn( 'BoxSpawnManager.getMostFrequentColorsInFirstItems: Không có items để phân tích' );
            return [];
        }

        // Đếm tần suất xuất hiện của từng màu (item type)
        const colorFrequency = new Map<number, number>();

        for ( const itemId of firstItems )
        {
            const currentCount = colorFrequency.get( itemId ) || 0;
            colorFrequency.set( itemId, currentCount + 1 );
        }

        // Chuyển đổi Map thành array và sắp xếp theo tần suất giảm dần
        const sortedColors = Array.from( colorFrequency.entries() )
            .map( ( [ itemId, frequency ] ) => ( {
                itemId,
                frequency,
                percentage: Math.round( ( frequency / firstItems.length ) * 100 )
            } ) )
            .sort( ( a, b ) => b.frequency - a.frequency );

        // Lấy top x màu
        const topColors = sortedColors.slice( 0, Math.min( topCount, sortedColors.length ) );
        return topColors;
    }
    //#endregion

    public randomBox (): number
    {
        if ( this.boxSpawnList.length === 0 )
        {
            return -10;
        }
        const randomIndex = Math.floor( Math.random() * this.boxSpawnList.length );
        return this.boxSpawnList[ randomIndex ];
    }
    //#region RemoveFirstBoxData
    public removeFirstBoxData ( boxID: number ): void
    {
        for ( let i = 0; i < this.boxSpawnList.length; i++ )
        {
            if ( this.boxSpawnList[ i ] === boxID )
            {
                this.boxSpawnList.splice( i, 1 );
                break;
            }
        }
    }

    onCollectItem ( id: number ): void
    {
        this.currentItemData.forEach( ( item, index ) =>
        {
            if ( item === id )
            {
                this.currentItemData.splice( index, 1 );
            }
        } );
    }
}


