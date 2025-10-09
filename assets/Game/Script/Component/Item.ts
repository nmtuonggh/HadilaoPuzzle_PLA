import { _decorator, Component, MeshRenderer, Node, Material } from 'cc';
import { BoxContainer } from './BoxContainer';
import { ShelfContainer } from './ShelfContainer';
import { GameConfig } from '../Core/GameConfig';
const { ccclass, property } = _decorator;

@ccclass( 'Item' )
export class Item extends Component
{
    //#region Field
    @property()
    private id: number = 0;
    //#endregion

    //#region Property
    public get Id ()
    {
        return this.id;
    }
    //#endregion

    //#region Method
    public setMaterial ( material: Material ): void
    {
        let meshRenderers = this.node.getComponentsInChildren( MeshRenderer );
        for ( const meshRenderer of meshRenderers )
        {
            meshRenderer.material = material;
        }
    }

    public onPick (): void
    {
        // Thử tìm BoxSlot phù hợp trong BoxContainer
        const boxContainer = BoxContainer.Instance;
        const availableBoxSlot = boxContainer.findSlotForItem( this.id );
        if ( availableBoxSlot )
        {
            availableBoxSlot.addItem( this, GameConfig.ITEM_MOVE_HEIGHT, GameConfig.ItemMovingScaleMulti );
            return;
        }

        // Nếu không tìm thấy BoxSlot phù hợp, thử tìm ShelfSlot
        const shelfContainer = ShelfContainer.Instance;
        if ( shelfContainer )
        {
            const availableShelfSlot = shelfContainer.findShelfSlot();
            if ( availableShelfSlot )
            {
                availableShelfSlot.addItem( this, GameConfig.ITEM_MOVE_HEIGHT, GameConfig.ItemMovingScaleMulti );
                return;
            }
        }
    }
    //#endregion
}


