import pandas as pd
import json
import os

# Définir le chemin du fichier Excel
excel_path = '/home/ubuntu/morocco-map-viz/repartition-des-hopitaux-par-region-et-province-2020.xlsx'
json_path = '/home/ubuntu/morocco-map-viz/hospital_data.json'

try:
    # Lire le fichier Excel
    print("Lecture du fichier Excel...")
    df = pd.read_excel(excel_path, sheet_name='Hôpitaux', header=None, skiprows=3)

    print(f"Dimensions du DataFrame: {df.shape}")
    print("Premières lignes du DataFrame brut:")
    print(df.head(10))

    # Afficher les premières lignes pour comprendre la structure
    print("\nStructure des données:")
    for i in range(min(5, len(df))):
        print(f"Ligne {i}: {df.iloc[i].tolist()}")

    # Définir les noms de colonnes basés sur l'inspection
    # Colonnes importantes basées sur la structure typique des données marocaines
    df.columns = ['Index', 'Région', 'Province/Délégation', 'Nom_établissement',
                  'Catégorie', 'Commune', 'Nb_lits', 'Statut', 'Remarques']

    # Nettoyer les données
    print("\nNettoyage des données...")

    # Supprimer les lignes où 'Région' est NaN ou vide
    df = df.dropna(subset=['Région'])
    df = df[df['Région'].astype(str).str.strip() != '']

    # Filtrer les lignes qui ne sont pas des régions valides
    df = df[df['Région'].apply(lambda x: isinstance(x, str) and len(x) > 2)]

    # Nettoyer les chaînes de caractères
    df['Région'] = df['Région'].astype(str).str.strip()
    df['Nom_établissement'] = df['Nom_établissement'].astype(str).str.strip()
    df['Catégorie'] = df['Catégorie'].astype(str).str.strip()
    df['Commune'] = df['Commune'].astype(str).str.strip()

    # Gérer les valeurs manquantes pour les lits
    df['Nb_lits'] = pd.to_numeric(df['Nb_lits'], errors='coerce').fillna(0).astype(int)

    print(f"Données après nettoyage: {len(df)} lignes")
    print("\nRégions uniques trouvées:")
    print(df['Région'].unique())

    # Préparer les données pour le format attendu par l'application web
    hospital_data = []

    for _, row in df.iterrows():
        hospital = {
            'region': row['Région'],
            'delegation': row['Province/Délégation'] if pd.notna(row['Province/Délégation']) else '',
            'nom': row['Nom_établissement'],
            'categorie': row['Catégorie'],
            'commune': row['Commune'],
            'lits': int(row['Nb_lits']) if pd.notna(row['Nb_lits']) else 0
        }
        hospital_data.append(hospital)

    # Statistiques par région
    stats_by_region = {}
    for region in df['Région'].unique():
        region_data = df[df['Région'] == region]
        stats_by_region[region] = {
            'total_hospitals': len(region_data),
            'total_beds': int(region_data['Nb_lits'].sum()),
            'categories': region_data['Catégorie'].value_counts().to_dict()
        }

    # Sauvegarder les données dans un format compatible avec l'application web
    output_data = {
        'hospitals': hospital_data,
        'statistics': stats_by_region,
        'metadata': {
            'total_hospitals': len(df),
            'total_beds': int(df['Nb_lits'].sum()),
            'regions_count': len(df['Région'].unique()),
            'categories_count': len(df['Catégorie'].unique())
        }
    }

    # Sauvegarder en JSON
    with open(json_path, 'w', encoding='utf-8') as f:
        json.dump(output_data, f, ensure_ascii=False, indent=2)

    print(f"\n✅ Données sauvegardées avec succès dans {json_path}")
    print(f"📊 Résumé:")
    print(f"   - Total hôpitaux: {len(df)}")
    print(f"   - Total lits: {int(df['Nb_lits'].sum())}")
    print(f"   - Régions: {len(df['Région'].unique())}")
    print(f"   - Catégories: {len(df['Catégorie'].unique())}")

    # Afficher un échantillon des données générées
    print("\n📋 Échantillon des données générées:")
    for i, hospital in enumerate(hospital_data[:5]):
        print(
            f"   {i + 1}. {hospital['nom']} - {hospital['region']} - {hospital['categorie']} - {hospital['lits']} lits")

except FileNotFoundError:
    print(f"❌ Erreur: Le fichier {excel_path} n'a pas été trouvé.")
    print("Veuillez vérifier le chemin du fichier.")

except Exception as e:
    print(f"❌ Erreur lors du traitement: {str(e)}")
    print("Type d'erreur:", type(e).__name__)

    # Afficher plus d'informations de débogage
    import traceback

    print("\nDétails de l'erreur:")
    traceback.print_exc()