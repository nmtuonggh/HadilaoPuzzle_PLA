import { _decorator, Component, MeshRenderer, Node, Material } from 'cc';
const { ccclass, property } = _decorator;

@ccclass( 'Item' )
export class Item extends Component
{
    //#region Field
    @property()
    private id: number;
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
    //#region Move

    //#endregion

    //#endregion
}


