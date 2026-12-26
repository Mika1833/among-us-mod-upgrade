using TMPro;
using UnityEngine;

namespace TorBugfix;

/// <summary>Kleine Helfer für die Bahn-Fenster: Bild, Schrift und Mausklick.</summary>
internal static class BahnUi
{
    internal static SpriteRenderer Flaeche(Transform eltern, string bild, Vector3 ort, float breite, Color? farbe = null)
    {
        var ding = new GameObject("Bahn_" + bild) { layer = eltern.gameObject.layer };
        ding.transform.SetParent(eltern, false);
        ding.transform.localPosition = ort;
        var maler = ding.AddComponent<SpriteRenderer>();
        maler.sprite = AssetLoader.Bild(bild);
        maler.color = farbe ?? Color.white;
        ding.transform.localScale = Vector3.one * (breite / maler.sprite.bounds.size.x);
        return maler;
    }

    // Kopie einer Schrift des Spiels, so macht es auch der Mod
    internal static TextMeshPro Schrift(Transform eltern, string text, Vector3 ort, Vector2 feld, float groesse, Color farbe)
    {
        var schrift = UnityEngine.Object.Instantiate(HudManager.Instance.KillButton.cooldownTimerText, eltern);
        schrift.name = "Bahn_Text";
        schrift.gameObject.layer = eltern.gameObject.layer;
        schrift.transform.localScale = Vector3.one;
        schrift.transform.localPosition = ort;
        schrift.rectTransform.sizeDelta = feld;
        schrift.alignment = TextAlignmentOptions.Center;
        schrift.enableWordWrapping = true;
        schrift.enableAutoSizing = true;
        schrift.fontSizeMin = 0.5f;
        schrift.fontSizeMax = groesse;
        schrift.color = farbe;
        schrift.text = text;
        schrift.gameObject.SetActive(true);
        return schrift;
    }

    internal static Vector2 Maus() => HudManager.Instance.UICamera.ScreenToWorldPoint(Input.mousePosition);

    internal static bool Ueber(Bounds feld)
    {
        var maus = Maus();
        return maus.x >= feld.min.x && maus.x <= feld.max.x && maus.y >= feld.min.y && maus.y <= feld.max.y;
    }

    internal static bool Geklickt(Renderer feld) => Input.GetMouseButtonDown(0) && Ueber(feld.bounds);
}
