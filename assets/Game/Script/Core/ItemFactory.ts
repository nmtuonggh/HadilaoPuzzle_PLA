import { _decorator, Component, Node, Prefab, instantiate, Vec3, PhysicMaterial, Collider } from 'cc';
import { LevelData } from '../Data/LevelData';
import { Item } from '../Component/Item';
import { GameConfig } from './GameConfig';
const { ccclass, property } = _decorator;

@ccclass( 'ItemFactory' )
export class ItemFactory extends Component
{
    @property( Node )
    public spawnParent: Node = null;
    @property( LevelData )
    private levelData: LevelData = null!;
    @property(PhysicMaterial)
    public physicsMaterial: PhysicMaterial = null!;


    private itemPool: Node[][] = [];
    private spawnOrder: number[] = [];
    private currentSpawnIndex: number = 0;

    get CurrentSpawnIndex (): number
    {
        return this.currentSpawnIndex;
    }
    get SpawnOrder (): number[]
    {
        return this.spawnOrder;
    }
    set SpawnOrder ( value: number[] )
    {
        this.spawnOrder = value;
    }


    /**
     * Khởi tạo pool items dựa trên LevelData
     */
    public initializePool (): void
    {
        // Tạo spawn order từ LevelData
        this.clearPool();

        this.spawnOrder = this.levelData.generateSpawnOrder();
        const itemCounts = this.levelData.getItemCounts();

        this.itemPool = [];

        for ( let i = 0; i < this.levelData.itemDataList.length; i++ )
        {
            const itemData = this.levelData.itemDataList[ i ];
            const count = itemCounts[ i ];

            // Tạo pool cho loại item này
            const pool: Node[] = [];
            for ( let j = 0; j < count; j++ )
            {
                const itemNode = instantiate( itemData.prefab );
                itemNode.getComponent( Item ).Id = itemData.id;
                itemNode.active = false;

                if ( this.spawnParent )
                {
                    itemNode.setParent( this.spawnParent );
                    itemNode.getComponentsInChildren(Collider).forEach((collider) => {
                        collider.material = this.physicsMaterial;
                    });
                }

                pool.push( itemNode );
            }

            this.itemPool.push( pool );
        }

        this.currentSpawnIndex = 0;
    }

    /**
     * Spawn item tiếp theo theo thứ tự đã xáo trộn
     */
    public spawnNextItem ( worldPosition: Vec3 ): Node | null
    {
        if ( this.currentSpawnIndex >= this.spawnOrder.length )
        {
            return null;
        }
        const itemTypeIndex = this.spawnOrder[ this.currentSpawnIndex ];
        const itemNode = this.getItemFromPool( itemTypeIndex );

        if ( itemNode )
        {
            // Set vị trí spawn
            itemNode.setWorldPosition( worldPosition );
            itemNode.active = true;
            itemNode.setScale( GameConfig.ITEM_START_SCALE );
            this.currentSpawnIndex++;
        }

        return itemNode;
    }

    /**
     * Lấy item từ pool theo type index
     */
    private getItemFromPool ( itemTypeIndex: number ): Node | null
    {
        if ( itemTypeIndex < 0 || itemTypeIndex >= this.itemPool.length )
        {
            console.error( `Invalid item type index: ${ itemTypeIndex }` );
            return null;
        }

        const pool = this.itemPool[ itemTypeIndex ];

        // Tìm item inactive đầu tiên trong pool
        for ( let i = 0; i < pool.length; i++ )
        {
            if ( !pool[ i ].active )
            {
                return pool[ i ];
            }
        }

        console.warn( `No available item in pool for type ${ itemTypeIndex }` );
        return null;
    }

    public returnItemToPool ( itemNode: Node ): void
    {
        itemNode.active = false;
        // Có thể reset position về gốc nếu cần
        itemNode.setPosition( Vec3.ZERO );
    }

    public clearPool (): void
    {
        for ( const pool of this.itemPool )
        {
            for ( const item of pool )
            {
                if ( item && item.isValid )
                {
                    item.destroy();
                }
            }
        }
        this.itemPool = [];
        this.spawnOrder = [];
        this.currentSpawnIndex = 0;
    }

    /**
     * Reset spawn index về 0 để spawn lại từ đầu
     */
    public resetSpawnIndex (): void
    {
        this.currentSpawnIndex = 0;

        // Deactivate tất cả items
        for ( const pool of this.itemPool )
        {
            for ( const item of pool )
            {
                if ( item && item.isValid )
                {
                    item.active = false;
                }
            }
        }
    }

    /**
     * Lấy thông tin trạng thái hiện tại
     */
    public getSpawnInfo (): { current: number, total: number, remaining: number }
    {
        return {
            current: this.currentSpawnIndex,
            total: this.spawnOrder.length,
            remaining: this.spawnOrder.length - this.currentSpawnIndex
        };
    }

    /**
     * Kiểm tra có còn items để spawn không
     */
    public hasItemsToSpawn (): boolean
    {
        return this.currentSpawnIndex < this.spawnOrder.length;
    }

    /**
     * Lấy danh sách x item tiếp theo sẽ được spawn
     * @param count Số lượng item muốn preview (default: 5)
     * @returns Array các item type index sẽ được spawn tiếp theo
     */
    public getXItemsNext ( count: number = 5 ): number[]
    {
        const nextItems: number[] = [];
        const startIndex = this.currentSpawnIndex;
        const endIndex = Math.min( startIndex + count, this.spawnOrder.length );

        for ( let i = startIndex; i < endIndex; i++ )
        {
            nextItems.push( this.spawnOrder[ i ] );
        }

        return nextItems;
    }


    /**
     * Lấy item type tại vị trí cụ thể trong spawn order
     * @param index Index trong spawn order (relative to current position)
     * @returns Item type index hoặc -1 nếu out of bounds
     */
    public getItemAtPosition ( index: number ): number
    {
        const targetIndex = this.currentSpawnIndex + index;

        if ( targetIndex >= 0 && targetIndex < this.spawnOrder.length )
        {
            return this.spawnOrder[ targetIndex ];
        }

        return -1; // Out of bounds
    }

    /**
     * Lấy toàn bộ spawn order (copy để tránh mutation)
     * @returns Copy của spawn order array
     */
    public getSpawnOrder (): number[]
    {
        return [ ...this.spawnOrder ];
    }

    onDestroy (): void
    {
        this.clearPool();
    }
}


