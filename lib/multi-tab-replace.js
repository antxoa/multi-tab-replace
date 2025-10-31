'use strict';

module.exports = {
	activate() {
		this.commands = atom.commands.add('atom-workspace', {
			'multi-tab-replace:replace': () => this.replaceInOpenTabs()
		});
	},

	deactivate() {
		this.commands.dispose();
	},

	replaceInOpenTabs() {
		const editor = atom.workspace.getActiveTextEditor();
		if (!editor) {
			atom.notifications.addWarning('No hay editor activo');
			return;
		}

		const selected = editor.getSelectedText();
		if (!selected) {
			atom.notifications.addWarning('Selecciona texto primero');
			return;
		}

		atom.commands.dispatch(atom.views.getView(atom.workspace), 'native-ui:confirm', {
			message: 'Reemplazar con:',
			detailedMessage: 'Deja vacío para borrar',
			buttons: {
				'Cancelar': () => {},
				'Aceptar': (replaceText) => {
					const editors = atom.workspace.getTextEditors();
					let changed = 0;

					editors.forEach(ed => {
						const text = ed.getText();
						if (text.includes(selected)) {
							const escaped = selected.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
							const regex = new RegExp(escaped, 'g');
							const newText = text.replace(regex, replaceText || '');
							ed.setText(newText);
							changed++;
						}
					});

					atom.notifications.addSuccess(`Reemplazado en ${changed} tabs`);
				}
			}
		});
	}
};
