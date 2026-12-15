const { SlashCommandBuilder, EmbedBuilder, AttachmentBuilder, MessageFlags } = require('discord.js');
const { getdeeplink, getTinyUrl } = require("../../utils/getdeeplink.js")
const { checkDiscordUserExists, setDiscordUsers } = require("../../utils/database.js")
const wait = require('node:timers/promises').setTimeout;
const qr = require('qr-image');
const fs = require('fs');
const path = require('path');

const PUBLIC_DIR = path.join(__dirname, '..', '..', 'public');
if (!fs.existsSync(PUBLIC_DIR)) fs.mkdirSync(PUBLIC_DIR, { recursive: true });

module.exports = {
	data: new SlashCommandBuilder()
		.setName('getid')
		.setDescription('Get a ValuID'),
	async execute(interaction) {

		if (checkDiscordUserExists(interaction.user.id)) {
			return await interaction.reply({ content: "You have already requested a ValuID.",  flags: MessageFlags.Ephemeral });
		}
		
		await interaction.deferReply({ flags: MessageFlags.Ephemeral });
		const deeplinkurl = await getdeeplink();
		const tinyurl = await getTinyUrl(deeplinkurl);
		var qr_png = qr.image(deeplinkurl, { type: 'png' });
		const pngname = `${interaction.user.id}qr_code.png`;
		const pngpath = path.join(PUBLIC_DIR, pngname);
		await new Promise((resolve, reject) => {
			const stream = qr_png.pipe(fs.createWriteStream(pngpath));
			stream.on('finish', resolve);
			stream.on('error', reject);
		});
		const file = new AttachmentBuilder(pngpath);
		
		await interaction.editReply({ embeds: [templateEmbed(pngname, tinyurl)], files: [file] });
		setDiscordUsers(interaction.user.id);
	},
};

const templateEmbed = (pngname, tinylink) => {
	return new EmbedBuilder()
	.setColor(0x0099FF)
	.setTitle('Your ValuID Link')
	.setURL(tinylink)
	.setAuthor({ name: 'Valu', iconURL: 'https://pbs.twimg.com/profile_images/1499065754313887747/_YAZWd_X_400x400.jpg', url: 'https://valu.earth' })
	.setDescription('Please click on the link in a mobile device to open the Verus Mobile app, or scan the QR code to create a ValuID@')
	.setThumbnail('https://pbs.twimg.com/profile_images/1499065754313887747/_YAZWd_X_400x400.jpg')
	.setImage(`attachment://${pngname}`)
	.setTimestamp()
	.setFooter({ text: 'Sent from Valu', iconURL: 'https://pbs.twimg.com/profile_images/1499065754313887747/_YAZWd_X_400x400.jpg' })
};