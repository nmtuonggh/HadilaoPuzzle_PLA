import { _decorator, Component, Node } from 'cc';
import { EventListener } from '../Utils/EventListener';
import { GameEvent } from '../Utils/GameEvent';
const { ccclass, property } = _decorator;

@ccclass( 'GameLose' )
export class GameLose extends Component
{
    //đăng ký event
    start ()
    {
        EventListener.on( GameEvent.ON_GAME_LOSE, this.onGameLose, this );
    }

    //hủy đăng ký event
    onDestroy ()
    {
        EventListener.off( GameEvent.ON_GAME_LOSE, this.onGameLose, this );
    }

    //hàm xử lý event
    private onGameLose ()
    {
        //hiện popup thua
        this.node.active = true;
    }
}


