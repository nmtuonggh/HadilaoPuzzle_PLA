import { _decorator, Component, EventTarget, Node } from 'cc';
import { Item } from '../Item';

const { ccclass, property } = _decorator;

export interface ISlot
{
    linkItem: Item;

    addItem (item: Item, height: number, scaleMulti: number): void;
}
