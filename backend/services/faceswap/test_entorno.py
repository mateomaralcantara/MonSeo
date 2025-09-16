import sys
import subprocess

def check_module(module_name):
    try:
        __import__(module_name)
        print(f"✅ Módulo '{module_name}' está instalado.")
    except ModuleNotFoundError:
        print(f"❌ Módulo '{module_name}' NO está instalado.")
        return False
    return True

def check_virtual_env():
    if hasattr(sys, 'real_prefix') or (hasattr(sys, 'base_prefix') and sys.base_prefix != sys.prefix):
        print(f"✅ Entorno virtual activado correctamente: {sys.prefix}")
    else:
        print("❌ No estás en un entorno virtual activado correctamente.")

def list_installed_packages():
    print("\n📦 Paquetes instalados en este entorno:")
    subprocess.call([sys.executable, "-m", "pip", "list"])

# Ejecución
print("🔍 Comprobando entorno y módulos...")
check_virtual_env()
check_module("cv2")
check_module("insightface")
list_installed_packages()
