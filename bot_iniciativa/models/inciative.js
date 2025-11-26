class Iniciativa {


    constructor() {
        if (Iniciativa.instance) return Iniciativa.instance;
        this.characthers = [];
        this.rounds = 0;
        Iniciativa.instance = this;
    }

    
    // ------------- Methods for characthers/ organizing characthers-------------
    addCharacther(characther) {
        this.characthers.push(characther);
    }

    organize() {
        this.characthers.sort((a, b) => b.iniciative - a.iniciative);
    }

    deleteCharacther(name) {
        this.characthers = this.characthers.filter(characther => characther.name !== name);
    }


    // ------------- Methods for rounds/effects management -------------
    nextRound() {
        this.rounds += 1;
        
        this.characthers.forEach(characther => {
            if (!characther.effects) return;
            
            characther.effects.forEach(effect => effect.tick());
            characther.effects = characther.effects.filter(e => e.duration > 0);
        });
    }

    // ------------- Methods for effects management -------------
    addEffectToCharacther(charactherName, effect) {
        const characther = this.characthers.find(c => c.name === charactherName);
        if (characther) {
            characther.addEffect(effect);
        }
        else {
            throw new Error(`Characther ${charactherName} not found.`);
        }
    }

    retireEffectFromCharacther(charactherName, effectName) {
        const characther = this.getCharacterByName(charactherName);
        if (characther) {
            characther.effects = characther.effects.filter(e => e.name !== effectName);
        }
    }

    // ------------- Methods for turn management -------------

    getCharacterByName(name) {
        const characther = this.characthers.find(c => c.name === name);
        if (!characther) {
            throw new Error(`Characther ${name} not found.`);
        }
        return characther;
    }

    resetInitiative() {
        this.rounds = 0;
        this.currentCharacterIndex = -1;
        this.characthers.forEach(characther => {
            if (characther.effects) {
                characther.effects = [];
            }
        });
    }

}

module.exports = new Iniciativa();
