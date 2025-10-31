'use strict';

module.exports = {
	activate() {
		this.commands = atom.commands.add('atom-workspace', {
			'multi-tab-replace:replace': () => this.replaceInOpenTabs()
		});
	},

	deactivate() {
		if (this.commands) this.commands.dispose();
	},

	replaceInOpenTabs() {
		const editor = atom.workspace.getActiveTextEditor();
		if (!editor) {
			atom.notifications.addWarning('No hay editor activo');
			return;
		}

		const selected = editor.getSelectedText();
		if (!selected.trim()) {
			atom.notifications.addWarning('Selecciona texto primero');
			return;
		}

		const panel = atom.workspace.addModalPanel({
			item: this.createInputPanel(selected)
		});

		setTimeout(() => {
			const input = panel.item.querySelector('#replace-input');
			if (input) input.focus();
		}, 50);

		this.currentPanel = panel;
	},

	createInputPanel(selected) {
		const container = document.createElement('div');
		container.style.padding = '24px';
		container.style.background = '#2d2d2d';
		container.style.color = '#e0e0e0';
		container.style.fontFamily = 'system-ui, -apple-system, sans-serif';
		container.style.maxWidth = '800px';
		container.style.borderRadius = '12px';
		container.style.boxShadow = '0 8px 32px rgba(0,0,0,0.5)';

		// Título
		const title = document.createElement('h3');
		title.textContent = 'Reemplazar en todos los tabs abiertos';
		title.style.margin = '0 0 20px';
		title.style.fontSize = '18px';
		title.style.fontWeight = '600';
		title.style.textAlign = 'center';
		container.appendChild(title);

		// === CAMPO BUSCAR ===
		const labelSearch = document.createElement('label');
		labelSearch.textContent = 'Buscar:';
		labelSearch.style.display = 'block';
		labelSearch.style.margin = '0 0 8px';
		labelSearch.style.fontWeight = '600';
		container.appendChild(labelSearch);

		const searchBox = document.createElement('textarea');
		searchBox.value = selected;
		searchBox.readOnly = true;
		searchBox.rows = 6;
		searchBox.style.width = '100%';
		searchBox.style.minHeight = '100px';
		searchBox.style.resize = 'vertical';
		searchBox.style.background = '#3a3a3a';
		searchBox.style.color = '#e0e0e0';
		searchBox.style.border = '1px solid #555';
		searchBox.style.borderRadius = '8px';
		searchBox.style.padding = '12px';
		searchBox.style.marginBottom = '20px';
		searchBox.style.fontFamily = 'Fira Code, Menlo, monospace';
		searchBox.style.fontSize = '13px';
		searchBox.style.lineHeight = '1.5';
		searchBox.style.overflow = 'auto';
		container.appendChild(searchBox);

		// === CAMPO REEMPLAZAR ===
		const labelReplace = document.createElement('label');
		labelReplace.textContent = 'Reemplazar con: (vacío = borrar)';
		labelReplace.style.display = 'block';
		labelReplace.style.margin = '0 0 8px';
		labelReplace.style.fontWeight = '600';
		container.appendChild(labelReplace);

		const replaceBox = document.createElement('textarea');
		replaceBox.id = 'replace-input';
		replaceBox.placeholder = 'Deja vacío para borrar';
		replaceBox.rows = 6;
		replaceBox.style.width = '100%';
		replaceBox.style.minHeight = '100px';
		replaceBox.style.resize = 'vertical';
		replaceBox.style.background = '#3a3a3a';
		replaceBox.style.color = '#e0e0e0';
		replaceBox.style.border = '1px solid #555';
		replaceBox.style.borderRadius = '8px';
		replaceBox.style.padding = '12px';
		replaceBox.style.marginBottom = '20px';
		replaceBox.style.fontFamily = 'Fira Code, Menlo, monospace';
		replaceBox.style.fontSize = '13px';
		replaceBox.style.lineHeight = '1.5';
		replaceBox.style.overflow = 'auto';
		container.appendChild(replaceBox);

		// === BOTONES ===
		const buttons = document.createElement('div');
		buttons.style.textAlign = 'right';

		const cancelBtn = document.createElement('button');
		cancelBtn.textContent = 'Cancelar';
		cancelBtn.className = 'btn';
		cancelBtn.style.marginRight = '12px';
		cancelBtn.onclick = () => this.closePanel();

		const okBtn = document.createElement('button');
		okBtn.textContent = 'Aceptar';
		okBtn.className = 'btn btn-primary';
		okBtn.onclick = () => {
			const replaceText = replaceBox.value;
			this.closePanel();
			this.executeReplace(selected, replaceText);
		};

		buttons.appendChild(cancelBtn);
		buttons.appendChild(okBtn);
		container.appendChild(buttons);

		return container;
	},

	closePanel() {
		if (this.currentPanel) {
			this.currentPanel.destroy();
			this.currentPanel = null;
		}
	},

	executeReplace(searchText, replaceText) {
		const editors = atom.workspace.getTextEditors();
		let changed = 0;

		editors.forEach(ed => {
			const text = ed.getText();
			if (text.includes(searchText)) {
				const escaped = searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
				const newText = text.replace(new RegExp(escaped, 'g'), replaceText);
				ed.setText(newText);
				changed++;
			}
		});

		if (changed > 0) {
			atom.notifications.addSuccess(`Reemplazado en ${changed} tabs`);
		} else {
			atom.notifications.addInfo('No se encontró en ningún tab');
		}
	}
};
