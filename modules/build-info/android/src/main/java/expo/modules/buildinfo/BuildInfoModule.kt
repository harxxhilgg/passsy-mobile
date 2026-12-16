package expo.modules.buildinfo

import android.content.Context
import androidx.core.content.pm.PackageInfoCompat
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class BuildInfoModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("PasssyBuildInfo")

    Constant("versionName") {
      val packageInfo = context.packageManager.getPackageInfo(context.packageName, 0)
      packageInfo.versionName ?: "0.0.0"
    }

    Constant("versionCode") {
      val packageInfo = context.packageManager.getPackageInfo(context.packageName, 0)
      PackageInfoCompat.getLongVersionCode(packageInfo).toInt()
    }

    Constant("commitHash") {
      val resId = context.resources.getIdentifier(
        "passsy_git_hash",
        "string",
        context.packageName,
      )
      if (resId != 0) context.getString(resId) else "0000000"
    }
  }
}
