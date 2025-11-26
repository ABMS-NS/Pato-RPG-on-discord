require('dotenv').config();

const { Client, GatewayIntentBits } = require('discord.js');
const Iniciativa = require('./models/inciative');
const Characther = require('./models/characther');
const Effect = require('./models/effect');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent]
});

const PREFIX = '!';

// Comandos disponíveis
const commands = {
    // Comandos de personagem
    add: (msg, args) => {
        if (args.length < 1) return msg.reply('❌ Use: add [nome do personagem]');
        const name = args.join(' ');
        const char = new Characther(name);
        Iniciativa.addCharacther(char);
        msg.reply(`✅ Personagem "${name}" adicionado!`);
    },

    remove: (msg, args) => {
        if (args.length < 1) return msg.reply('❌ Use: remove [nome do personagem]');
        const name = args.join(' ');
        try {
            Iniciativa.deleteCharacther(name);
            msg.reply(`✅ Personagem "${name}" removido!`);
        } catch (error) {
            msg.reply(`❌ ${error.message}`);
        }
    },

    list: (msg) => {
        const chars = Iniciativa.characthers;
        if (chars.length === 0) return msg.reply('Nenhum personagem na iniciativa.');
        
        const list = chars.map(char => {
            const effects = char.effects?.length ? ` (${char.effects.map(e => `${e.name}:${e.duration}`).join(', ')})` : '';
            return `- ${char.name} (Iniciativa: ${char.iniciative})${effects}`;
        }).join('\\n');
        
        msg.reply(`**Personagens:**\\n${list}`);
    },

    // Comandos de iniciativa
    roll: (msg, args) => {
        if (args.length < 2) return msg.reply('❌ Use: !roll [nome] [valor]');
        const value = parseInt(args.pop());
        const name = args.join(' ');
        
        if (isNaN(value)) return msg.reply('❌ O valor da iniciativa deve ser um número!');
        
        try {
            const char = Iniciativa.getCharacterByName(name);
            char.alterIniciative(value);
            msg.reply(`Iniciativa de "${name}" alterada para ${char.iniciative}`);
        } catch (error) {
            msg.reply(`❌ ${error.message}`);
        }
    },

    start: (msg) => {
        Iniciativa.organize();
        Iniciativa.resetInitiative();
        const order = Iniciativa.characthers.map((char, i) => 
            `${i + 1}. ${char.name} (${char.iniciative})`
        ).join('\n');
        msg.reply(`**Iniciativa organizada!**\n${order}`);
    },

    // Comandos de turno
    next: (msg) => {
        const next = Iniciativa.nextTurn();
        if (!next) return msg.reply('❌ Nenhum personagem na iniciativa!');
        
        const effects = next.effects?.length ? 
            `\n**Efeitos ativos:** ${next.effects.map(e => `${e.name}:${e.duration}`).join(', ')}` : '';
            
        msg.reply(`⏭Turno de **${next.name}**${effects}`);
    },

    round: (msg) => {
        msg.reply(`Round atual: ${Iniciativa.rounds}`);
    },

    // Comandos de efeito
    effect: (msg, args) => {
        if (args.length < 3) return msg.reply('❌ Use: !effect [nome do personagem] [nome do efeito] [duração]');
        
        const duration = parseInt(args.pop());
        const effectName = args.pop();
        const charName = args.join(' ');
        
        if (isNaN(duration)) return msg.reply('❌ A duração deve ser um número!');
        
        try {
            const effect = new Effect(effectName, duration);
            Iniciativa.addEffectToCharacther(charName, effect);
            msg.reply(`Efeito "${effectName}" (${duration} rounds) adicionado a "${charName}"`);
        } catch (error) {
            msg.reply(`❌ ${error.message}`);
        }
    },

    'remove-effect': (msg, args) => {
        if (args.length < 2) return msg.reply('❌ Use: !remove-effect [nome do personagem] [nome do efeito]');
        
        const effectName = args.pop();
        const charName = args.join(' ');
        
        try {
            Iniciativa.retireEffectFromCharacther(charName, effectName);
            msg.reply(`Efeito "${effectName}" removido de "${charName}"`);
        } catch (error) {
            msg.reply(`❌ ${error.message}`);
        }
    },

    // Comando de ajuda
    help: (msg) => {
        const helpText = `
📖 **Comandos Disponíveis:**

**Personagens:**
!add [nome] - Adiciona um personagem
!remove [nome] - Remove um personagem
!list - Lista todos os personagens

**Iniciativa:**
!roll [nome] [valor] - Adiciona valor à iniciativa do personagem
!start - Organiza a iniciativa e inicia o combate

**Turnos:**
!next - Passa para o próximo personagem
!round - Mostra o round atual

**Efeitos:**
!effect [personagem] [efeito] [duração] - Adiciona um efeito
!remove-effect [personagem] [efeito] - Remove um efeito`;
        
        msg.reply(helpText);
    }
};

client.once('ready', () => console.log('✅ Logado como ' + client.user.tag));

client.on('messageCreate', msg => {
    if (!msg.content.startsWith(PREFIX) || msg.author.bot) return;

    const args = msg.content.slice(PREFIX.length).trim().split(/\s+/);
    const command = args.shift().toLowerCase();

    if (commands[command]) {
        commands[command](msg, args);
    }
});

client.login(process.env.TOKEN);
