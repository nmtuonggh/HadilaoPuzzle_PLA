import { _decorator, AudioClip, Component, instantiate, Node, Prefab } from 'cc';
import { EventDispatcher } from '../designPatterns/observer/EventDispatcher';
import { EventName } from '../designPatterns/observer/EventName';
const { ccclass, property } = _decorator;

@ccclass( 'TextAnimController' )
export class TextAnimController extends Component
{
    @property( Prefab )
    fantasticPrefab: Prefab = null;

    @property( Prefab )
    goodjobPrefab: Prefab = null;

    @property( Prefab )
    nicePrefab: Prefab = null;

    @property( AudioClip )
    niceClip: AudioClip = null;

    @property( AudioClip )
    goodjobClip: AudioClip = null;

    @property( AudioClip )
    fantasticClip: AudioClip = null;

    @property( Node )
    spawnParent: Node = null;

    // Cooldown tracking
    private lastSpawnTime: number = 0;
    private readonly SPAWN_COOLDOWN: number = 1000; // 1 second in milliseconds

    onEnable (): void
    {
        EventDispatcher.addListener( EventName.PlayRandomTextAnimation, this.randomSpawnPrefab, this );
    }

    onDisable (): void
    {
        EventDispatcher.removeListener( EventName.PlayRandomTextAnimation, this.randomSpawnPrefab, this );
    }

    public randomSpawnPrefab (): void
    {
        // Check cooldown - if less than 1 second has passed since last spawn, don't spawn
        const currentTime = Date.now();
        if ( currentTime - this.lastSpawnTime < this.SPAWN_COOLDOWN )
        {
            return;
        }

        const prefabs = [ this.fantasticPrefab, this.goodjobPrefab, this.nicePrefab ];
        const audio = [ this.fantasticClip, this.goodjobClip, this.niceClip ];

        // Filter out null prefabs
        const validPrefabs: Prefab[] = [];
        const validAudio: AudioClip[] = [];

        for ( let i = 0; i < prefabs.length; i++ )
        {
            if ( prefabs[ i ] )
            {
                validPrefabs.push( prefabs[ i ] );
                validAudio.push( audio[ i ] );
            }
        }

        if ( validPrefabs.length === 0 )
        {
            console.warn( 'TextAnimController: No valid prefabs to spawn' );
            return;
        }

        // Random selection
        const randomIndex = Math.floor( Math.random() * validPrefabs.length );
        const selectedPrefab = validPrefabs[ randomIndex ];
        const selectedAudio = validAudio[ randomIndex ];

        // Spawn the prefab
        const spawnedNode = instantiate( selectedPrefab );
        const parent = this.spawnParent || this.node;
        parent.addChild( spawnedNode );

        // Update last spawn time
        this.lastSpawnTime = currentTime;

        // Play audio
        if ( selectedAudio )
        {
            EventDispatcher.dispatch( EventName.PlaySFX, selectedAudio );
        }
    }
}


