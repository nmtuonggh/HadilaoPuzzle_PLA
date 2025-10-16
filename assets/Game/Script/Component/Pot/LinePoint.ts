import { _decorator, Component, MeshRenderer, Node } from 'cc';
import { Item, ItemState } from '../Item';
const { ccclass, property } = _decorator;

@ccclass( 'LinePoint' )
export class LinePoint extends Component
{
    @property( Node )
    public below: Node | null = null;
    @property( Node )
    public floating: Node | null = null;

    linkItemTop: Node | null = null;
    linkItemBottom: Node | null = null;

    protected onLoad (): void
    {
        this.node.getComponentsInChildren( MeshRenderer ).forEach( ( meshRenderer ) =>
        {
            meshRenderer.enabled = false;
        } )
    }

    onPickItem ( pickItem: Node )
    {
        //1. Unlink node pick
        this.linkItemTop = null;
        //2. Set Bottom node to top
        if ( this.linkItemBottom )
        {
            this.linkItemBottom.getComponent( Item ).switchState( ItemState.Floating );
            let item = this.linkItemBottom.getComponent( Item );
            this.linkItemTop = item.node;
        }
        this.linkItemBottom = null;
    }
}


