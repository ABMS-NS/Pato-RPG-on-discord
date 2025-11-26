class characther{

    
    constructor(name){
        this.name = name;
        this.iniciative = 0; 
        this.effects = [];;
    }

    addEffect(effect) {
        this.effects.push(effect);
    }

    alterIniciative(value) {
        this.iniciative += value;
    }



}