/* Fractions de PV et bouton Full HP, repris du calculateur de Baat01 (MIT, voir ../licenses/MIT-baat01.txt) */
var HP_FRACTIONS_CONFIG = [
	{ key: "16", divisor: 16, label: "1/16", desc: "Leftovers, Toxic/Burn, Hail/Sandstorm, Grassy Terrain" },
	{ key: "10", divisor: 10, label: "1/10", desc: "Life Orb recoil" },
	{ key: "8",  divisor: 8,  label: "1/8",  desc: "Stealth Rock neutral, Poison, Black Sludge" },
	{ key: "6",  divisor: 6,  label: "1/6",  desc: "Rocky Helmet" },
	{ key: "4",  divisor: 4,  label: "1/4",  desc: "Substitute, Sitrus Berry" },
	{ key: "3",  divisor: 3,  label: "1/3",  desc: "Regenerator" },
	{ key: "2",  divisor: 2,  label: "1/2",  desc: "Belly Drum, Recover, Roost, Pinch Berry" }
];

function updateHpFractionsFromMaxHp(maxHp, container) {
	var $container = $(container);
	if (!$container.hasClass("hp-fractions-container")) {
		$container = $container.find(".hp-fractions-container");
	}
	if (!$container.length) return;

	var num = Number(maxHp);
	var isInvalid = isNaN(num) || num <= 0;

	// Ensure mode button exists
	var $modeBtn = $container.find(".hp-fraction-mode-btn");
	if (!$modeBtn.length) {
		$modeBtn = $('<button type="button" class="hp-fraction-mode-btn mode-minus" data-mode="minus" title="Mode actuel : Soustraction (-). Cliquer pour passer en Addition (+)">-</button>');
		$container.append($modeBtn);
	}
	var mode = $modeBtn.attr("data-mode") === "plus" ? "plus" : "minus";
	var actionVerb = mode === "plus" ? "add" : "deduct";

	for (var i = 0; i < HP_FRACTIONS_CONFIG.length; i++) {
		var cfg = HP_FRACTIONS_CONFIG[i];
		var val = isInvalid ? 0 : Math.floor(num / cfg.divisor);
		var $valSpan = $container.find(".hp-frac-" + cfg.key);
		$valSpan.text(val);
		var $btn = $valSpan.closest(".hp-frac-item");
		if ($btn.length) {
			$btn.attr("data-value", val);
			$btn.attr("data-fraction", cfg.label);
			$btn.attr("title", "Click to " + actionVerb + " " + val + " HP (" + cfg.label + " - " + cfg.desc + ")");
		}
	}
}

function updateHpFractions(poke, maxHp) {
	if (!poke) return;
	var $poke = $(poke);
	if (typeof maxHp === "undefined" || maxHp === null) {
		maxHp = Number($poke.find(".max-hp").first().text()) || 0;
	}
	updateHpFractionsFromMaxHp(maxHp, $poke);
}

function setHpFractionMode($btn, mode) {
	var isPlus = mode === "plus";
	var newMode = isPlus ? "plus" : "minus";
	$btn.attr("data-mode", newMode);
	$btn.text(isPlus ? "+" : "-");
	$btn.toggleClass("mode-plus", isPlus).toggleClass("mode-minus", !isPlus);
	$btn.attr("title", isPlus
		? "Mode actuel : Addition (+). Cliquer pour passer en Soustraction (-)"
		: "Mode actuel : Soustraction (-). Cliquer pour passer en Addition (+)");

	var $container = $btn.closest(".hp-fractions-container");
	var actionVerb = isPlus ? "add" : "deduct";
	$container.find(".hp-frac-item").each(function () {
		var $item = $(this);
		var fraction = $item.attr("data-fraction");
		var val = $item.attr("data-value") || $item.find(".hp-frac-val").text();
		var cfg = null;
		for (var k = 0; k < HP_FRACTIONS_CONFIG.length; k++) {
			if (HP_FRACTIONS_CONFIG[k].label === fraction) {
				cfg = HP_FRACTIONS_CONFIG[k];
				break;
			}
		}
		var desc = cfg ? cfg.desc : "";
		$item.attr("title", "Click to " + actionVerb + " " + val + " HP (" + fraction + (desc ? " - " + desc : "") + ")");
	});
}

window.HP_FRACTIONS_CONFIG = HP_FRACTIONS_CONFIG;
window.updateHpFractions = updateHpFractions;
window.updateHpFractionsFromMaxHp = updateHpFractionsFromMaxHp;
window.setHpFractionMode = setHpFractionMode;

// Toggle HP fractions mode (+ / -)
$(document).on("click", ".hp-fraction-mode-btn", function (e) {
	e.preventDefault();
	e.stopPropagation();
	var $btn = $(this);
	var currentMode = $btn.attr("data-mode") === "plus" ? "plus" : "minus";
	setHpFractionMode($btn, currentMode === "minus" ? "plus" : "minus");
});

// Clickable HP Fractions to deduct/add damage from/to Current HP
$(document).on("click", ".hp-fractions-container .hp-frac-item, .hp-fractions-container .hp-fraction-btn", function (e) {
	e.preventDefault();
	var $item = $(this);
	var $panel = $item.closest(".poke-info");
	if (!$panel.length) return;

	var $currentHpInput = $panel.find(".current-hp");
	if (!$currentHpInput.length) return;

	var maxHp = parseInt($panel.find(".max-hp").first().text(), 10);
	if (isNaN(maxHp) || maxHp <= 0) {
		maxHp = parseInt($panel.find(".hp .total").first().text(), 10) || 0;
	}

	var currentVal = $currentHpInput.val();
	var currentHp = parseInt(currentVal, 10);
	if (isNaN(currentHp)) {
		currentHp = maxHp;
	}

	var amount = parseInt($item.attr("data-value") || $item.find(".hp-frac-val").text(), 10) || 0;
	if (amount <= 0) return;

	var $container = $item.closest(".hp-fractions-container");
	var $modeBtn = $container.find(".hp-fraction-mode-btn");
	var isAddition = $modeBtn.attr("data-mode") === "plus";

	var newHp;
	if (isAddition) {
		newHp = Math.min(maxHp, currentHp + amount);
	} else {
		newHp = Math.max(0, currentHp - amount);
	}

	$currentHpInput.val(newHp);
	calcPercentHP($panel, maxHp, newHp);
	$currentHpInput.trigger("change").trigger("input");
});

$(document).on("keydown", ".hp-fractions-container .hp-frac-item, .hp-fractions-container .hp-fraction-btn", function (e) {
	if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
		e.preventDefault();
		$(this).trigger("click");
	}
});

// Reset to Full HP button
$(document).on("click", ".btn-reset-full-hp", function (e) {
	e.preventDefault();
	var $panel = $(this).closest(".poke-info");
	if (!$panel.length) {
		$panel = $(this).closest("#p1, #p2");
	}
	if (!$panel.length) return;

	var $currentHpInput = $panel.find(".current-hp");
	if (!$currentHpInput.length) return;

	var maxHp = parseInt($panel.find(".max-hp").first().text(), 10);
	if (isNaN(maxHp) || maxHp <= 0) {
		maxHp = parseInt($panel.find(".hp .total").first().text(), 10) || 0;
	}
	if (maxHp <= 0) return;

	$currentHpInput.val(maxHp);
	calcPercentHP($currentHpInput.parent(), maxHp, maxHp);
	$currentHpInput.trigger("input").trigger("change");
});


(function () {
	var base = calcHP;
	window.calcHP = function (poke) { base(poke); updateHpFractions(poke); };
	var KEY = 'nullCalcSettings', s = {};
	try { s = JSON.parse(nulStore.getItem(KEY) || '{}') || {}; } catch (e) { s = {}; }
	function montrer(sel, on) { Array.prototype.forEach.call(document.querySelectorAll(sel), function (x) { x.style.display = on ? '' : 'none'; }); }
	function reglage(id, cle, sel) {
		var c = document.getElementById(id); if (!c || !sel) return;
		c.checked = s[cle] !== false; montrer(sel, c.checked);
		c.addEventListener('change', function () { try { s = JSON.parse(nulStore.getItem(KEY) || '{}') || {}; } catch (e) {} s[cle] = c.checked; nulStore.setItem(KEY, JSON.stringify(s)); montrer(sel, c.checked); });
	}
	reglage('setting-toggle-hp-fractions', 'showHpFractions', '.hp-fractions-container, .btn-reset-full-hp');
	reglage('setting-toggle-move-filter', 'showMoveFilter', '#move-search-container');
	$('#p1, #p2').each(function () { updateHpFractions($(this)); });
})();
