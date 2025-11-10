import { _decorator, Prefab, SpriteFrame } from 'cc';
import { bh } from 'db://scriptable-asset/scriptable_runtime';
const { ccclass, property } = _decorator;

@bh.createAssetMenu( 'ItemData', 'ScriptableAsset/ItemData' )
@bh.scriptable( 'ItemData' )
export class ItemData extends bh.ScriptableAsset
{
    @property( Prefab )
    public prefab: Prefab = null!;

    @property( SpriteFrame )
    public icon: SpriteFrame = null!;

    @property()
    public weight: number = 1;

    @property()
    public id: number = 0;
}


