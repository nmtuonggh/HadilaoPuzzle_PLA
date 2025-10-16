import { _decorator, Component, Node, Prefab } from 'cc';
const { ccclass, property } = _decorator;

@ccclass( 'ItemData' )
export class ItemData
{
    @property( Prefab )
    public prefab: Prefab = null!;

    @property()
    public weight: number = 1;

    @property()
    public id: number = 0;
}

@ccclass( 'LevelData' )
export class LevelData extends Component
{

    @property( { group: { name: 'Field', id: '1' } } )
    public totalItem: number = 0;
    @property([ ItemData ] )
    public itemDataList: ItemData[] = [];
 
    private spawnOrder: number[] = [];
    private itemCounts: number[] = [];

    /**
     * Tính toán số lượng từng item dựa trên weight và tổng số item
     * Đảm bảo mỗi item có số lượng chia hết cho 3
     */
    public calculateItemCounts (): number[]
    {
        // Tính tổng weight
        const totalWeight = this.itemDataList.reduce( ( sum, item ) => sum + item.weight, 0 );

        // Tính số lượng cơ bản cho mỗi item
        const baseCounts: number[] = [];
        let remainingItems = this.totalItem;

        for ( let i = 0; i < this.itemDataList.length; i++ )
        {
            const percentage = this.itemDataList[ i ].weight / totalWeight;
            let count = Math.floor( ( this.totalItem * percentage ) / 3 ) * 3; // Làm tròn xuống và đảm bảo chia hết cho 3

            // Đảm bảo mỗi item có ít nhất 3 cái
            if ( count < 3 ) count = 3;

            baseCounts.push( count );
            remainingItems -= count;
        }

        // Phân phối items còn lại (phải là bội số của 3)
        while ( remainingItems >= 3 )
        {
            // Tìm item có weight cao nhất để thêm 3 items
            let maxWeightIndex = 0;
            for ( let i = 1; i < this.itemDataList.length; i++ )
            {
                if ( this.itemDataList[ i ].weight > this.itemDataList[ maxWeightIndex ].weight )
                {
                    maxWeightIndex = i;
                }
            }
            baseCounts[ maxWeightIndex ] += 3;
            remainingItems -= 3;
        }

        this.itemCounts = baseCounts;
        return this.itemCounts;
    }

    /**
     * Tạo danh sách thứ tự spawn items và xáo trộn
     */
    public generateSpawnOrder (): number[]
    {
        if ( this.itemCounts.length === 0 )
        {
            this.calculateItemCounts();
        }

        this.spawnOrder = [];

        // Tạo danh sách theo số lượng đã tính
        for ( let i = 0; i < this.itemCounts.length; i++ )
        {
            for ( let j = 0; j < this.itemCounts[ i ]; j++ )
            {
                this.spawnOrder.push( i );
            }
        }

        // Xáo trộn danh sách bằng Fisher-Yates algorithm
        this.shuffleArray( this.spawnOrder );
        return this.spawnOrder;
    }

    private shuffleArray ( array: number[] ): void
    {
        for ( let i = array.length - 1; i > 0; i-- )
        {
            const j = Math.floor( Math.random() * ( i + 1 ) );
            [ array[ i ], array[ j ] ] = [ array[ j ], array[ i ] ];
        }
    }

    public getSpawnOrder (): number[]
    {
        return [ ...this.spawnOrder ]; // Return copy để tránh modify từ bên ngoài
    }

    public getItemCounts (): number[]
    {
        return [ ...this.itemCounts ]; // Return copy để tránh modify từ bên ngoài
    }
}


